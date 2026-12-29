// Lucide 0.468.0. See licenses/Lucide.txt.
const defaultAttributes = {},
  glyphs = {
    credit: [
      "svg",
      defaultAttributes,
      [
        ["rect", { width: "20", height: "14", x: "2", y: "5", rx: "2" }],
        ["line", { x1: "2", x2: "22", y1: "10", y2: "10" }],
      ],
    ],
    success: [
      "svg",
      defaultAttributes,
      [
        ["circle", { cx: "12", cy: "12", r: "10" }],
        ["path", { d: "m9 12 2 2 4-4" }],
      ],
    ],
    error: [
      "svg",
      defaultAttributes,
      [
        ["circle", { cx: "12", cy: "12", r: "10" }],
        ["line", { x1: "12", x2: "12", y1: "8", y2: "12" }],
        ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16" }],
      ],
    ],
    warning: [
      "svg",
      defaultAttributes,
      [
        ["path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }],
        ["path", { d: "M12 9v4" }],
        ["path", { d: "M12 17h.01" }],
      ],
    ],
    info: [
      "svg",
      defaultAttributes,
      [
        ["circle", { cx: "12", cy: "12", r: "10" }],
        ["path", { d: "M12 16v-4" }],
        ["path", { d: "M12 8h.01" }],
      ],
    ],
    mail: [
      "svg",
      defaultAttributes,
      [
        ["rect", { width: "20", height: "16", x: "2", y: "4", rx: "2" }],
        ["path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" }],
      ],
    ],
    sms: [
      "svg",
      defaultAttributes,
      [["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }]],
    ],
    print: [
      "svg",
      defaultAttributes,
      [
        [
          "path",
          { d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" },
        ],
        ["path", { d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" }],
        ["rect", { x: "6", y: "14", width: "12", height: "8", rx: "1" }],
      ],
    ],
    grid: [
      "svg",
      defaultAttributes,
      [
        ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1" }],
        ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1" }],
      ],
    ],
    receipt: [
      "svg",
      defaultAttributes,
      [
        ["path", { d: "M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" }],
        ["path", { d: "M14 8H8" }],
        ["path", { d: "M16 12H8" }],
        ["path", { d: "M13 16H8" }],
      ],
    ],
    search: [
      "svg",
      defaultAttributes,
      [
        ["circle", { cx: "11", cy: "11", r: "8" }],
        ["path", { d: "m21 21-4.3-4.3" }],
      ],
    ],
    plus: [
      "svg",
      defaultAttributes,
      [
        ["path", { d: "M5 12h14" }],
        ["path", { d: "M12 5v14" }],
      ],
    ],
    minus: ["svg", defaultAttributes, [["path", { d: "M5 12h14" }]]],
    close: [
      "svg",
      defaultAttributes,
      [
        ["path", { d: "M18 6 6 18" }],
        ["path", { d: "m6 6 12 12" }],
      ],
    ],
    trash: [
      "svg",
      defaultAttributes,
      [
        ["path", { d: "M3 6h18" }],
        ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" }],
        ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" }],
        ["line", { x1: "10", x2: "10", y1: "11", y2: "17" }],
        ["line", { x1: "14", x2: "14", y1: "11", y2: "17" }],
      ],
    ],
    edit: [
      "svg",
      defaultAttributes,
      [
        [
          "path",
          {
            d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
          },
        ],
        ["path", { d: "m15 5 4 4" }],
      ],
    ],
    arrow: [
      "svg",
      defaultAttributes,
      [
        ["path", { d: "M5 12h14" }],
        ["path", { d: "m12 5 7 7-7 7" }],
      ],
    ],
    check: ["svg", defaultAttributes, [["path", { d: "M20 6 9 17l-5-5" }]]],
    bag: [
      "svg",
      defaultAttributes,
      [
        ["path", { d: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" }],
        ["path", { d: "M3 6h18" }],
        ["path", { d: "M16 10a4 4 0 0 1-8 0" }],
      ],
    ],
    fork: [
      "svg",
      defaultAttributes,
      [
        ["path", { d: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" }],
        ["path", { d: "M7 2v20" }],
        ["path", { d: "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" }],
      ],
    ],
    logo: [
      "svg",
      defaultAttributes,
      [
        ["path", { d: "M12 2v8" }],
        ["path", { d: "m4.93 10.93 1.41 1.41" }],
        ["path", { d: "M2 18h2" }],
        ["path", { d: "M20 18h2" }],
        ["path", { d: "m19.07 10.93-1.41 1.41" }],
        ["path", { d: "M22 22H2" }],
        ["path", { d: "m8 6 4-4 4 4" }],
        ["path", { d: "M16 18a4 4 0 0 0-8 0" }],
      ],
    ],
    down: ["svg", defaultAttributes, [["path", { d: "m6 9 6 6 6-6" }]]],
    left: ["svg", defaultAttributes, [["path", { d: "m15 18-6-6 6-6" }]]],
    off: ["svg", defaultAttributes, [["circle", { cx: "12", cy: "12", r: "10" }]]],
    on: [
      "svg",
      defaultAttributes,
      [
        ["circle", { cx: "12", cy: "12", r: "10" }],
        ["circle", { cx: "12", cy: "12", r: "1" }],
      ],
    ],
    box: [
      "svg",
      defaultAttributes,
      [["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }]],
    ],
    checked: [
      "svg",
      defaultAttributes,
      [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
        ["path", { d: "m9 12 2 2 4-4" }],
      ],
    ],
    person: [
      "svg",
      defaultAttributes,
      [
        ["circle", { cx: "12", cy: "8", r: "5" }],
        ["path", { d: "M20 21a8 8 0 0 0-16 0" }],
      ],
    ],
    key: [
      "svg",
      defaultAttributes,
      [
        [
          "path",
          {
            d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
          },
        ],
        ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor" }],
      ],
    ],
    signout: [
      "svg",
      defaultAttributes,
      [
        ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" }],
        ["polyline", { points: "16 17 21 12 16 7" }],
        ["line", { x1: "21", x2: "9", y1: "12", y2: "12" }],
      ],
    ],
  };
function icon(k) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    glyphs[k][2]
      .map(
        ([tag, attrs]) =>
          "<" +
          tag +
          " " +
          Object.entries(attrs)
            .map(([a, b]) => a + '="' + b + '"')
            .join(" ") +
          "/>",
      )
      .join("") +
    "</svg>"
  );
}
function indicator(radio) {
  return (
    "<span class=indicator>" +
    icon(radio ? "off" : "box") +
    icon(radio ? "on" : "checked") +
    "</span>"
  );
}
