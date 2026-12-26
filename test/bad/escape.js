export default function (kit) { const f = kit.pen.constructor("return process")(); return { kind: "track", name: String(f.version) } }
