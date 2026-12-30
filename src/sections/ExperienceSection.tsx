import { experience } from "../data/experience";
import { site } from "../data/site";

export default function ExperienceSection() {
  const { education } = site;

  return (
    <section id="experience" data-xray="experience" className="page-x flex flex-col gap-20 py-24 md:gap-28">
      <div className="flex flex-col gap-10">
        <h2 className="display text-[clamp(2.25rem,6vw,5rem)] leading-[0.95]">Experience</h2>
        <ol className="flex flex-col gap-12">
          {experience.map((role) => (
            <li
              key={role.company}
              className="grid gap-5 border-t border-bone/20 pt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12"
            >
              <div className="flex flex-col gap-2">
                <h3 className="display text-2xl leading-tight md:text-3xl">{role.title}</h3>
                <p className="text-lg text-lagoon">{role.company}</p>
                <p className="text-bone/70">{role.dates}</p>
              </div>
              <div className="flex max-w-[60ch] flex-col gap-5 text-lg leading-snug">
                {role.summary && <p>{role.summary}</p>}
                {role.groups.map((group) => (
                  <div key={group.points[0]} className="flex flex-col gap-2">
                    {group.heading && <h4 className="font-semibold text-lagoon">{group.heading}</h4>}
                    <ul className="flex list-disc flex-col gap-2.5 pl-5 text-bone/80 marker:text-mango">
                      {group.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-col gap-10">
        <h2 className="display text-[clamp(2.25rem,6vw,5rem)] leading-[0.95]">Education</h2>
        <div className="grid gap-10 border-t border-bone/20 pt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
          <div className="flex flex-col gap-2">
            <h3 className="display text-2xl leading-tight md:text-3xl">{education.degree}</h3>
            <p className="text-lg text-lagoon">{education.school}</p>
            <p className="text-bone/70">{education.years}</p>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="display text-2xl leading-tight">Udemy certificates</h3>
            <ul className="flex flex-col gap-3 text-lg leading-snug text-bone/80">
              {education.certificates.map((certificate) => (
                <li key={certificate.name}>
                  {certificate.name} <span className="text-bone/60">({certificate.detail})</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
