const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} = require("@modelcontextprotocol/sdk/types.js");

const { readFile } = require("node:fs/promises");
const { resolve, dirname } = require("path");
const { renderPdf, themeKeyOf, checkStructure } = require("./lib/render-pdf.js");
const { renderHtml } = require("./lib/render-html.js");
const { renderPng } = require("./lib/render-png.js");
const { listThemes } = require("./lib/theme-list.js");
const THEMES = require("./lib/themes.js");

// Descriptions are generated from the registry so a new theme only has to be
// added in lib/themes.js.
const THEME_NAMES = Object.keys(THEMES);
const BUILTIN_THEMES = THEME_NAMES.filter((name) => THEMES[name].builtin);
const PLUGIN_THEMES = THEME_NAMES.filter((name) => !THEMES[name].builtin);
const THEME_DESCRIPTION =
  `Theme. Plugin themes: ${PLUGIN_THEMES.map((name) => `${name} (${THEMES[name].description})`).join("; ")}. ` +
  `md2pdf built-ins: ${BUILTIN_THEMES.join(", ")}. ` +
  "Or an absolute path to a .css file. Defaults to 'default'. A `theme:` key in the document's front matter is ignored.";
const NO_TOC_DESCRIPTION = THEME_NAMES.filter((name) => THEMES[name].toc === false).join(", ");

const TOOLS = [
  {
    name: "markdown_to_pdf",
    description:
      "Convert markdown content to a PDF file using md2pdf (Playwright/Chromium engine). Supports Mermaid diagrams, KaTeX math, syntax highlighting, tables, callouts, TOC, page numbers, running header/footer, and themes. See the `theme` parameter for the available names. Returns the path to the generated PDF file.",
    inputSchema: {
      type: "object",
      properties: {
        source: {
          type: "string",
          description: "Raw markdown string to convert. Takes priority over path if both are provided.",
        },
        path: {
          type: "string",
          description: "Absolute path to a .md file on disk. Used when source is not provided.",
        },
        outputPath: {
          type: "string",
          description: "Optional output path for the PDF file. Defaults to a temp file.",
        },
        theme: {
          type: "string",
          description:
            THEME_DESCRIPTION,
          default: "default",
        },
        mermaidTheme: {
          type: "string",
          description:
            "Optional Mermaid diagram theme override (default, base, dark, neutral). Auto-matched to the selected theme when omitted.",
        },
        toc: {
          type: "boolean",
          description:
            `Generate a table of contents. Defaults to true except for themes where a TOC breaks the layout (${NO_TOC_DESCRIPTION}).`,
        },
        tocDepth: {
          type: "number",
          description: "TOC depth (1-6): how many heading levels to include.",
        },
        tocPageBreak: {
          type: "boolean",
          description: "Insert a page break after the table of contents.",
        },
        h1NewPage: {
          type: "boolean",
          description: "Start every H1 heading on a new page.",
        },
        hrPageBreak: {
          type: "boolean",
          description: "Treat horizontal rules (---) as page breaks.",
        },
        outline: {
          type: "boolean",
          description: "Embed a PDF outline/bookmark tree from headings.",
        },
        paper: {
          type: "string",
          description: "Paper size: A4, Letter, or Legal.",
        },
        margin: {
          type: "string",
          description: "Page margin for all sides, e.g. '20mm'. When no margin is given, laporan-tugas and tugas-kuliah use the Indonesian academic 4/3/3/4 cm (top/right/bottom/left).",
        },
        marginTop: { type: "string", description: "Top page margin, e.g. '25mm'." },
        marginBottom: { type: "string", description: "Bottom page margin, e.g. '25mm'." },
        marginLeft: { type: "string", description: "Left page margin, e.g. '20mm'." },
        marginRight: { type: "string", description: "Right page margin, e.g. '20mm'." },
        fontSize: { type: "string", description: "Body font size override, e.g. '11pt'." },
        lineHeight: { type: "number", description: "Line height override, e.g. 1.5." },
        header: {
          type: "boolean",
          description: "Enable the default running header (document title/date).",
        },
        footer: {
          type: "boolean",
          description: "Enable the default running footer.",
        },
        headerTemplate: {
          type: "string",
          description:
            "Custom HTML template for the running header. Tokens: {title}, {pageNumber}, {totalPages}, {date}. Overrides `header` when set.",
        },
        footerTemplate: {
          type: "string",
          description:
            "Custom HTML template for the running footer. Tokens: {title}, {pageNumber}, {totalPages}, {date}. Overrides `footer` when set.",
        },
        pageNumbers: {
          type: ["boolean", "string"],
          description:
            "Page numbers: false hides them, true (default) uses md2pdf's default position, or a position string (top-left, top-center, top-right, bottom-left, bottom-center, bottom-right). surat-dinas defaults to false.",
        },
        autoNumberCaptions: {
          type: "boolean",
          description:
            "Inject auto-numbered caption lines: 'Gambar N.' below each image and 'Tabel N.' above each table (md2pdf emits no <figure>/<caption>, so this pre-pass is required for figure/table numbering). Already-numbered captions are left untouched.",
        },
        open: {
          type: "boolean",
          description: "If true, opens the PDF in the default viewer after generation.",
          default: false,
        },
      },
    },
  },
  {
    name: "markdown_to_html",
    description:
      "Convert markdown content to a standalone HTML file using pandoc. Includes syntax highlighting, MathML for equations, and clean default styling. Returns the path to the generated HTML file.",
    inputSchema: {
      type: "object",
      properties: {
        source: {
          type: "string",
          description: "Raw markdown string to convert. Takes priority over path if both are provided.",
        },
        path: {
          type: "string",
          description: "Absolute path to a .md file on disk. Used when source is not provided.",
        },
        outputPath: {
          type: "string",
          description: "Optional output path for the HTML file. Defaults to a temp file.",
        },
        open: {
          type: "boolean",
          description: "If true, opens the HTML in the default browser after generation.",
          default: false,
        },
      },
    },
  },
  {
    name: "markdown_to_png",
    description:
      "Convert markdown content to PNG image files using pandoc + DrissionPage (headless Chrome via CDP). Returns paths to the generated PNG files. Requires Python 3.6+, DrissionPage, and an installed Chrome or Edge browser.",
    inputSchema: {
      type: "object",
      properties: {
        source: {
          type: "string",
          description: "Raw markdown string to convert. Takes priority over path if both are provided.",
        },
        path: {
          type: "string",
          description: "Absolute path to a .md file on disk. Used when source is not provided.",
        },
        outputPath: {
          type: "string",
          description: "Optional output path prefix for the PNG file(s). Defaults to a temp file.",
        },
        open: {
          type: "boolean",
          description: "If true, opens the first PNG in the default viewer after generation.",
          default: false,
        },
      },
    },
  },
  {
    name: "list_themes",
    description:
      "List every available theme with its description, the document conventions it expects, and the sample file that doubles as a template. Takes no arguments.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

async function resolveSource(args) {
  if (args.source && args.source.trim()) {
    return { markdown: args.source, sourceDescription: "provided markdown" };
  }
  if (args.path) {
    const absPath = resolve(args.path);
    const content = await readFile(absPath, "utf-8");
    return { markdown: content, sourceDescription: `file: ${absPath}`, sourceDir: dirname(absPath) };
  }
  throw new Error(
    "Either 'source' (markdown string) or 'path' (file path) must be provided."
  );
}

// Open a file with the OS default handler (cross-platform).
function openPath(target) {
  const { execFile } = require("node:child_process");
  if (process.platform === "win32") {
    // "start" is a cmd.exe builtin and needs a shell; explorer.exe opens the
    // path itself, including paths that contain spaces.
    // explorer.exe needs backslashes; "D:/x/a.pdf" would open Documents.
    execFile("explorer.exe", [resolve(target)]);
  } else if (process.platform === "darwin") {
    execFile("open", [target]);
  } else {
    execFile("xdg-open", [target]);
  }
}

async function dispatchTool(name, args) {
  switch (name) {
    case "markdown_to_pdf": {
      const { markdown, sourceDescription, sourceDir } = await resolveSource(args);
      const pdfPath = await renderPdf(markdown, args.outputPath, {
        sourceDir,
        theme: args.theme,
        mermaidTheme: args.mermaidTheme,
        toc: args.toc,
        tocDepth: args.tocDepth,
        tocPageBreak: args.tocPageBreak,
        h1NewPage: args.h1NewPage,
        hrPageBreak: args.hrPageBreak,
        outline: args.outline,
        paper: args.paper,
        margin: args.margin,
        marginTop: args.marginTop,
        marginBottom: args.marginBottom,
        marginLeft: args.marginLeft,
        marginRight: args.marginRight,
        fontSize: args.fontSize,
        lineHeight: args.lineHeight,
        header: args.header,
        footer: args.footer,
        headerTemplate: args.headerTemplate,
        footerTemplate: args.footerTemplate,
        pageNumbers: args.pageNumbers,
        autoNumberCaptions: args.autoNumberCaptions,
      });
      if (args.open) openPath(pdfPath);
      const warnings = checkStructure(themeKeyOf(args.theme || "default"), markdown);
      const warningText = warnings.length
        ? `\n\nPeringatan:\n${warnings.map((w) => `- ${w}`).join("\n")}`
        : "";
      return `PDF generated from ${sourceDescription}:\n- ${pdfPath}${warningText}`;
    }
    case "markdown_to_html": {
      const { markdown, sourceDescription } = await resolveSource(args);
      const htmlPath = await renderHtml(markdown, args.outputPath);
      if (args.open) openPath(htmlPath);
      return `HTML generated from ${sourceDescription}:\n- ${htmlPath}`;
    }
    case "markdown_to_png": {
      const { markdown, sourceDescription } = await resolveSource(args);
      const result = await renderPng(markdown, args.outputPath);
      if (args.open && result.paths.length > 0) openPath(result.paths[0]);
      const title =
        result.paths.length > 1
          ? `PNG pages (${result.paths.length}) generated from ${sourceDescription}:`
          : `PNG generated from ${sourceDescription}:`;
      return [title, ...result.paths.map((p) => `- ${p}`)].join("\n");
    }
    case "list_themes": {
      return listThemes();
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

const server = new Server(
  { name: "markdown-preview", version: require("./.claude-plugin/plugin.json").version },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: TOOLS,
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    const result = await dispatchTool(
      request.params.name,
      request.params.arguments
    );
    return {
      content: [{ type: "text", text: result }],
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

const transport = new StdioServerTransport();
server.connect(transport).catch(console.error);

module.exports = { dispatchTool, TOOLS };
