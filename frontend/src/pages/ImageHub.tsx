import pages from "../lib/tools.json";
import { Link, useSearchParams } from "react-router";
import { ArrowLeft, Contrast, Crop, FileType2, FlipHorizontal2, LayoutPanelLeft, Palette, RotateCw, ScanText, Scaling, Shrink, Type } from "lucide-react";
import ImageStudio from "./ImageStudio";

// [id, name, description, icon]
const groups = [
  { title: "Start here", color: "#7962f5", items: [["editor", "All-in-one editor", "Every tool on one screen", LayoutPanelLeft]] },
  { title: "Shape and size", color: "#3b7de0", items: [["crop", "Crop", "Keep the part you need", Crop], ["resize", "Resize", "Set width and height", Scaling], ["rotate", "Rotate", "Turn left or right", RotateCw], ["flip", "Flip", "Mirror your photo", FlipHorizontal2]] },
  { title: "Colour and light", color: "#d98a1f", items: [["adjust", "Adjust", "Brightness, contrast, saturation", Contrast], ["filters", "Filters", "Vivid, soft and black and white", Palette]] },
  { title: "Text", color: "#14968a", items: [["text", "Add text", "Titles and captions", Type], ["replace", "Replace text", "Change English text in a photo", ScanText]] },
  { title: "Export", color: "#e05252", items: [["compress", "Compress", "Make the file smaller", Shrink], ["convert", "Convert format", "PNG, JPG or WebP", FileType2]] },
] as const;

const tile = (color: string) => ({ background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 55%, #160f5c))` });

export default function ImageHub({ tool }: { tool?: string }) {
  const [params] = useSearchParams();
  // A saved project with no tool chosen opens in the full editor.
  const chosen = (tool ?? params.get("tool")) ?? (params.has("project") ? "editor" : null);
  const group = groups.find((g) => g.items.some((i) => i[0] === chosen));
  const item = group?.items.find((i) => i[0] === chosen);

  if (group && item) {
    const [id, name, about, Icon] = item;
    return (
      <>
        <Link to="/studio/image" className="inline-flex items-center gap-2 text-sm font-semibold text-link"><ArrowLeft className="size-4" />All image tools</Link>
        <div className="my-4 flex items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl text-white" style={tile(group.color)}><Icon className="size-7" /></span>
          <div><h1 className="text-2xl font-bold">{name}</h1><p className="text-muted">{about}</p></div>
        </div>
        <div className="studio"><ImageStudio key={id} focus={id === "editor" ? "" : id} /></div>
      </>
    );
  }

  return (
    <div className="space-y-9">
      <header><h1 className="text-3xl font-bold">Image Studio</h1><p className="mt-1 text-muted">Pick what you want to do.</p></header>
      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="mb-3 text-lg font-bold">{g.title}</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {g.items.map(([id, name, about, Icon]) => (
              <Link key={id} to={pages.find((p) => p.studio === "image" && p.tool === id)?.slug.replace(/^/, "/") ?? `/studio/image?tool=${id}`} className="card p-5 text-center">
                <span className="mx-auto grid size-15 place-items-center rounded-2xl text-white" style={tile(g.color)}><Icon className="size-7" /></span>
                <h3 className="mt-4 font-bold">{name}</h3><p className="mt-1 text-sm text-muted">{about}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
