/* Text, skill logos, code windows and projects shown on top of the video. */
import { config } from "@/config/portfolio";
import { logos } from "./logos";

const Bar = ({ title }: { title: string }) => (
  <div className="window-bar"><i /><i /><i /><span>{title}</span></div>
);

const Logos = ({ names }: { names: string[] }) => (
  <ul className="dock">
    {names.map((name) => {
      const [Icon, text, color] = logos[name];
      return (
        <li key={name} className="float">
          <Icon style={{ color }} aria-hidden />
          <span>{text}</span>
        </li>
      );
    })}
  </ul>
);

export default function Overlay() {
  const { scenes, finale } = config.reel;
  return (
    <>
      {scenes.map((scene) => (
        <div key={scene.lineOne} className="layer" data-from={scene.from} data-to={scene.to}>
          <div className="shade" />
          <div className="headline">
            <p>{scene.label}</p>
            <h2>{scene.lineOne}<br /><span>{scene.lineTwo}</span></h2>
            <p className="note">{scene.text}</p>
          </div>

          <div className="float window slot-code">
            <Bar title={scene.code.file} />
            <pre>{scene.code.lines.map((line, i) => <code key={i}><b>{i + 1}</b>{line}</code>)}</pre>
          </div>

          <div className="float window slot-list">
            <Bar title={scene.list.title} />
            <ol>{scene.list.items.map((item) => <li key={item}>{item}</li>)}</ol>
          </div>

          <Logos names={scene.logos} />
        </div>
      ))}

      <div className="layer" data-from={finale.from} data-to={2}>
        <div className="shade" />
        <div className="headline">
          <p>{finale.label}</p>
          <h2>{finale.lineOne}<br /><span>{finale.lineTwo}</span></h2>
          <p className="note">{finale.text}</p>
        </div>
        <div className="float window work-window">
          <Bar title="Selected work" />
          <ul>
            {config.projects.map((p) => (
              <li key={p.title}>
                <a href={p.demo ?? "#work"} target={p.demo ? "_blank" : undefined} rel="noreferrer">
                  {p.poster ? <img src={p.poster} alt="" loading="lazy" /> : <em>Spring Boot · React</em>}
                  <span>{p.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <Logos names={finale.logos} />
      </div>
    </>
  );
}
