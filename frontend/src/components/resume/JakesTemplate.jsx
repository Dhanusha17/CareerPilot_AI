import "../../styles/resume.css";
const headings = /^(professional summary|summary|education|technical skills|skills|experience|work experience|internships|projects|certifications|achievements|awards|publications|languages)$/i;
export default function JakesTemplate({resume = {}}) {
  const lines = (resume.content || "").split(/\r?\n/).map(x => x.trim()).filter(Boolean);
  const name = lines.shift();
  const contact = [];
  while (lines.length && !headings.test(lines[0].replace(/:$/, "")) && contact.length < 2 && /@|\||https?:|linkedin|github|\+\d/i.test(lines[0])) contact.push(lines.shift());
  return <article className="jakes-resume"><header className="resume-header"><h1>{name || "Your Name"}</h1>{contact.map((line,i)=><div className="resume-contact" key={i}>{line}</div>)}</header><div className="resume-content">{lines.map((line,i)=>headings.test(line.replace(/:$/, "")) ? <h2 className="resume-heading" key={i}>{line.replace(/:$/, "")}</h2> : <p key={i}>{line.replace(/^[-*]\s+/, "• ")}</p>)}</div></article>;
}
