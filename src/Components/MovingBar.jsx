import { Icon } from "@iconify/react";

const brands = [
  { name: "GitHub", icon: "akar-icons:github-fill" },
  { name: "Google Drive", icon: "logos:google-drive-2020" },
  { name: "Node.Js", icon: "akar-icons:node-fill" },
  { name: "PHP", icon: "logos:php" },
  { name: "React", icon: "devicon:react" },
  { name: "API", icon: "carbon:api" },
  { name: "Python", icon: "logos:python" },
  { name: "C++", icon: "thesvg-color:cplusplus" },
];

export default function MovingBar() {
  return (
    <div className="marquee">
      <div className="marquee-track">
        {[1, 2].map((group) => (
          <div className="marquee-group" key={group}>
            {brands.map((brand) => (
              <div className="brand-item" key={brand.name}>
                <Icon icon={brand.icon} width={40} />
                <span>{brand.name}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}