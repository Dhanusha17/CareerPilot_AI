import {useState} from "react";
import {createPortal} from "react-dom";
import ResumePreview from "./ResumePreview";
export default function ResumeViewer({resume,onClose}) {
 const [zoom,setZoom]=useState(100);
 return createPortal(<div role="dialog" aria-modal="true" aria-label="Resume preview" className="fixed inset-0 z-[100] bg-slate-900 flex flex-col resume-viewer"><div className="resume-no-print flex flex-wrap gap-4 items-center p-4 text-white"><strong>{resume.title}</strong><button onClick={()=>setZoom(z=>Math.max(50,z-10))}>−</button><span>{zoom}%</span><button onClick={()=>setZoom(z=>Math.min(150,z+10))}>+</button><button onClick={()=>window.print()}>Save as PDF</button><button onClick={onClose}>Close</button></div><div className="flex-1 overflow-auto bg-gray-200"><div className="resume-viewer-paper" style={{zoom:zoom/100}}><ResumePreview resume={resume}/></div></div></div>,document.body);
}
