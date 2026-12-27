import { FileText, Image, Package, Shapes } from "lucide-react";
export const studios = [
  { id: "image", color: "#7962f5", shot: "/shots/image.webp", name: "Image Studio", about: "Crop, resize and clean up photos", icon: Image },
  { id: "product", color: "#d98a1f", shot: "/art/sneaker.webp", name: "Product Studio", about: "Product shots for your listings", icon: Package },
  { id: "pdf", color: "#e05252", shot: "/shots/pdf.webp", name: "PDF Studio", about: "Convert, merge and read documents", icon: FileText },
  { id: "design", color: "#14968a", shot: "/shots/design.webp", name: "Design Studio", about: "Posts, posters and thumbnails", icon: Shapes },
];
