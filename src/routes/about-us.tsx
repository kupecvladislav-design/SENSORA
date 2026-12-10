import { createFileRoute } from "@tanstack/react-router";
import { createPageMeta } from "@/lib/site-meta";
import { FactGuardPage } from "@/components/factguard-page";
export const Route = createFileRoute("/about-us")({head:()=>createPageMeta("/about-us","Про нас — SENSORA","Команда SENSORA — студенти INTITA University."),component:Page});
type Member = {name:string; role:string; initials:string; photo?:string};
const team: Member[] = [
 {name:"Марія Кравцова",role:"менеджерка проєкту",initials:"МК",photo:"/team/maria.webp"},
 {name:"Владислав Купець",role:"фронтенд-розробник",initials:"ВК",photo:"/team/vlad.webp"},
 {name:"Анна Ковтун",role:"бекенд-розробниця",initials:"АК",photo:"/team/anna.webp"},
 {name:"Дар'я Балик",role:"дизайнерка",initials:"ДБ",photo:"/team/daria.webp"},
 {name:"Іван Римкевич",role:"ментор команди",initials:"ІР",photo:"/team/ivan.webp"},
];
function Page(){return <FactGuardPage title="Про нас" subtitle="Люди за SENSORA">
 <section className="glass rounded-3xl p-5 sm:p-8 space-y-4">
 <p className="leading-relaxed">Ми студенти першого курсу INTITA University, і SENSORA — наш спільний проєкт. Інформації довкола щодня більшає, а розібратися, чому можна вірити, стає дедалі складніше. Тому ми створили AI-сервіс, з яким кожен може швидко перевірити факти та розпізнати ознаки маніпуляцій.</p>
 <p className="leading-relaxed">Проєкт ще в розробці, тому нам дуже важлива твоя думка. Протестуй SENSORA і залиш відгук: що варто додати і які помилки ти помітив(-ла) 💜</p>
 <a href="https://forms.gle/tWaA2EXMfR5G63LAA" target="_blank" rel="noopener noreferrer" className="inline-flex rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground transition-colors hover:bg-primary/90">Залишити відгук ↗</a>
 </section>
 <section className="mt-10" aria-labelledby="team-title"><h2 id="team-title" className="font-display text-2xl font-bold">Команда</h2>
 <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
 {team.map((member,i)=><article key={member.name} className={"glass flex min-w-0 flex-col items-center rounded-3xl p-5 text-center lg:col-span-2 "+(i===3?"lg:col-start-2":"")}>
 {member.photo?<img src={member.photo} alt={member.name} loading="lazy" className="h-36 w-36 rounded-full object-cover object-[50%_32%]"/>:<div aria-hidden="true" className="grid h-36 w-36 place-items-center rounded-full border border-primary/20 bg-secondary font-display text-3xl font-bold text-primary">{member.initials}</div>}
 <h3 className="mt-4 break-words text-lg font-bold">{member.name}</h3><p className="mt-1 text-sm text-muted-foreground">{member.role}</p></article>)}
 </div></section></FactGuardPage>;}
