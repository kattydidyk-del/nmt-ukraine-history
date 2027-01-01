import { useMemo, useState } from 'react';
import { topics, lessonModules } from './data/topics.js';
import { BookOpen, Map, Landmark, CalendarDays, ClipboardList, BarChart3, Search, ChevronRight, ArrowUpRight, GraduationCap, Menu, X, Clock3, Sparkles, CheckCircle2 } from 'lucide-react';

const nav = [
  {id:'course',label:'Навчання',icon:BookOpen},
  {id:'maps',label:'Історичні карти',icon:Map},
  {id:'culture',label:'Культура',icon:Landmark},
  {id:'dates',label:'Дати й постаті',icon:CalendarDays},
  {id:'tests',label:'Тестування',icon:ClipboardList},
  {id:'progress',label:'Мій прогрес',icon:BarChart3}
];

function App(){
  const [section,setSection]=useState('course');
  const [query,setQuery]=useState('');
  const [activeTopic,setActiveTopic]=useState(null);
  const [card,setCard]=useState(0);
  const [fullscreen,setFullscreen]=useState(false);
  const [testMode,setTestMode]=useState('base');
  const [answers,setAnswers]=useState({});
  const [finished,setFinished]=useState(false);
  const [menuOpen,setMenuOpen]=useState(false);
  const filtered=useMemo(()=>topics.filter(t=>(t.title+' '+t.description+' '+t.period).toLowerCase().includes(query.toLowerCase())),[query]);
  const setPage=(id)=>{setSection(id);setMenuOpen(false);setActiveTopic(null)};
  const progress=JSON.parse(localStorage.getItem('nmt-progress')||'{}');
  const lessonCards=activeTopic?(lessonModules[activeTopic.id]?.cards??[]):[];
  const markDone=(id)=>{const next={...progress,[id]:true};localStorage.setItem('nmt-progress',JSON.stringify(next));setActiveTopic(null)};
  const openLesson=(topic)=>{setActiveTopic(topic);setCard(0);setFullscreen(false)};
  const closeLesson=()=>setActiveTopic(null);
  const moveCard=(delta)=>setCard(v=>Math.max(0,Math.min(lessonCards.length-1,v+delta)));
  const touchStart=useState(null);
  const onTouchStart=(e)=>touchStart[1](e.touches[0].clientY);
  const onTouchEnd=(e)=>{if(touchStart[0]===null)return;const d=touchStart[0]-e.changedTouches[0].clientY;if(Math.abs(d)>45)moveCard(d>0?1:-1);touchStart[1](null)};
  const questionSet=[
    {q:'Яка археологічна культура відома розписною керамікою та великими поселеннями?',a:['Трипільська','Черняхівська','Зарубинецька','Кукутень-А',''],correct:0,why:'Трипільська культура відома мальованою керамікою та великими поселеннями.'},
    {q:'Установіть послідовність кочових спільнот у степах Північного Причорномор’я.',a:['Сармати','Кіммерійці','Скіфи'],correct:[1,2,0],why:'У шкільному курсі послідовність така: кіммерійці, скіфи, сармати.'},
    {q:'Де розташована стоянка Королево?',a:['Поділля','Закарпаття','Полісся','Причорномор’я'],correct:1,why:'Королево — археологічна пам’ятка на Закарпатті.'}
  ];
  const score=questionSet.reduce((n,q,i)=>n+(answers[i]===q.correct?1:0),0);
  return <div className="app-shell">
    <aside className={'sidebar '+(menuOpen?'open':'')}>
      <div className="brand"><div className="brand-mark">І</div><div><b>ІСТОРІЯ</b><span>підготовка до НМТ</span></div><button className="mobile-close" onClick={()=>setMenuOpen(false)}><X size={18}/></button></div>
      <div className="side-caption">НАВЧАЛЬНИЙ ПРОСТІР</div>
      <nav>{nav.map(n=><button key={n.id} className={'nav-item '+(section===n.id?'active':'')} onClick={()=>setPage(n.id)}><n.icon size={18}/><span>{n.label}</span>{n.id==='course'&&<small>32</small>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="goal-card"><Sparkles size={17}/><b>Твоя ціль — 200</b><p>Послідовність важливіша за ідеальний темп. Навчайся регулярно.</p></div><span className="version">Навчальний проєкт · 2027</span></div>
    </aside>
    {menuOpen&&<button className="scrim" onClick={()=>setMenuOpen(false)} aria-label="Закрити меню"/>}
    <main className="main">
      <header className="topbar"><button className="menu-toggle" onClick={()=>setMenuOpen(true)}><Menu/></button><div className="crumb">ПІДГОТОВКА <span>/</span> {nav.find(n=>n.id===section)?.label.toUpperCase()}</div><div className="top-right"><span className="status-dot"/>Твій навчальний простір</div></header>
      {activeTopic? <section className={'lesson-view '+(fullscreen?'is-fullscreen':'')}>
        <div className="lesson-top"><button className="back-link" onClick={closeLesson}>← До всіх тем</button><span>ТЕМА {String(activeTopic.id).padStart(2,'0')} / 32</span><button className="expand-btn" onClick={()=>setFullscreen(v=>!v)}>{fullscreen?'Згорнути':'На весь екран'} ↗</button></div>
        <div className="lesson-heading"><div className="eyebrow">НАВЧАЛЬНИЙ МОДУЛЬ</div><h1>{activeTopic.title}</h1><p>{activeTopic.description}</p></div>
        {lessonCards.length>0?<>
          <div className="card-progress"><span>КАРТКА {card+1} З {lessonCards.length}</span><div>{lessonCards.map((_,i)=><i className={i<=card?'filled':''} key={i}/>)}</div></div>
          <article className="study-card" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <div className="study-card-inner"><div className="card-tag">{lessonCards[card].tag}</div><h2>{lessonCards[card].title}</h2><p>{lessonCards[card].body}</p><div className="key-note"><b>ЗАПАМ’ЯТАЙ</b><p>{lessonCards[card].note}</p></div></div>
            <div className="card-footer"><span>Гортай картки свайпом або кнопками</span><div><button onClick={()=>moveCard(-1)} disabled={card===0}>←</button><button onClick={()=>moveCard(1)} disabled={card===lessonCards.length-1}>→</button></div></div>
          </article>
          <div className="lesson-reference-grid">
            {[
              ["Ключові дати",lessonModules[activeTopic.id]?.keyDates,"date"],
              ["Історичні постаті",lessonModules[activeTopic.id]?.people,"person"],
              ["Терміни",lessonModules[activeTopic.id]?.terms,"term"],
              ["Орієнтуйся на карті",lessonModules[activeTopic.id]?.maps,"map"],
              ["Пам’ятки",lessonModules[activeTopic.id]?.monuments,"monument"]
            ].filter(([,items])=>items?.length).map(([heading,items,type])=><section className="lesson-reference-card" key={heading}><h3>{heading}</h3>{items.map((item,i)=><div className="reference-item" key={i}><b>{item[0]||item.title}</b><p>{item[1]||item.description}</p></div>)}</section>)}
          </div>
          <div className="lesson-sources"><span>Джерела для перевірки</span>{(lessonModules[activeTopic.id]?.sources||[]).map(url=><a href={url} target="_blank" rel="noreferrer" key={url}>{new URL(url).hostname}</a>)}</div>
          <div className="lesson-bottom"><span>{card===lessonCards.length-1?'Ти переглянула всі картки цієї добірки.':'Наступна картка відкриває новий короткий блок.'}</span><button className="primary-btn" onClick={()=>card<lessonCards.length-1?moveCard(1):markDone(activeTopic.id)}>{card<lessonCards.length-1?'Наступна картка':'Позначити тему пройденою'} <ChevronRight size={17}/></button></div>
        </>:<div className="feature-card lesson-placeholder"><div className="eyebrow">МОДУЛЬ У РОЗРОБЦІ</div><h2>Матеріал цієї теми ще готується</h2><p>Тема вже внесена до структури офіційної програми. Ми додамо до неї короткі навчальні картки, дати, персоналії, терміни, карти, пам’ятки та посилання на джерела після перевірки матеріалу.</p><div className="module-checklist"><span>Теорія та картки</span><span>Дати й історичні постаті</span><span>Терміни та поняття</span><span>Карти й культурні пам’ятки</span><span>Тренувальні завдання</span></div></div>}
      </section> : <div className="content">
        {section==='course'&&<><div className="hero"><div><div className="eyebrow">ТВОЯ ПІДГОТОВКА ДО НМТ · 2027</div><h1>Історія — це не<br/><em>зазубрювання.</em></h1><p>Розклади великий курс на зрозумілі частини. Вчи, перевіряй себе й повертайся до складного.</p><div className="hero-stats"><div><b>32</b><span>теми програми</span></div><div><b>4</b><span>формати завдань</span></div><div><b>1</b><span>система прогресу</span></div></div></div><div className="hero-art"><div className="art-circle"/><div className="art-label"><span>ІСТОРІЯ</span><b>УКРАЇНИ</b><small>від давнини до сьогодення</small></div><div className="art-stamp">НМТ<br/>2027</div></div></div>
          <div className="section-head"><div><div className="eyebrow">МАРШРУТ НАВЧАННЯ</div><h2>Теми курсу</h2><p>Обирай тему й проходь її у власному темпі.</p></div><div className="searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Знайти тему..."/></div></div>
          <div className="topic-grid">{filtered.map(t=><button className="topic-card" key={t.id} onClick={()=>openLesson(t)}><div className="topic-meta"><span>{String(t.id).padStart(2,'0')}</span><span>{t.period}</span></div><h3>{t.title}</h3><p>{t.description}</p><div className="topic-bottom"><span>{progress[t.id]?'Пройдено':'Почати навчання'}</span><ChevronRight size={17}/></div></button>)}</div>
          {filtered.length===0&&<div className="empty">За цим запитом тем не знайдено.</div>}
        </>}
        {section==='maps'&&<><div className="page-intro"><div className="eyebrow">ПРОСТІР І ЧАС</div><h1>Історичні карти</h1><p>Вчися читати історію через території, кордони, напрямки походів і місця ключових подій.</p></div><div className="feature-grid"><div className="feature-card map-placeholder"><div className="map-lines">◎</div><span>КАРТИ БУДУТЬ ДОДАНІ ПОЕТАПНО</span><h3>Українські землі в різні історичні періоди</h3><p>Кожна карта матиме легенду, часові межі, підписи й короткі завдання на орієнтування.</p></div><div className="feature-card"><div className="eyebrow">ПЛАН РОЗДІЛУ</div><h3>Що буде в цьому розділі</h3><ul><li>Київська Русь і князівства</li><li>Козацька держава та Гетьманщина</li><li>Українські землі у складі імперій</li><li>Українська революція 1917–1921 рр.</li><li>Україна в Другій світовій війні</li></ul></div></div></>}
        {section==='culture'&&<><div className="page-intro"><div className="eyebrow">ВІЗУАЛЬНА ПАМ’ЯТЬ</div><h1>Культура в образах</h1><p>Архітектура, образотворче мистецтво, книги й пам’ятки, які варто впізнавати на НМТ.</p></div><div className="culture-grid">{[['АРХІТЕКТУРА','Софійський собор у Києві','Київська Русь'],['ІКОНОПИС','Вишгородська ікона Богородиці','Київська Русь'],['АРХІТЕКТУРА','Хотинська фортеця','Середньовіччя'],['МИСТЕЦТВО','Козацький портрет','Козацька доба'],['ЛІТЕРАТУРА','«Енеїда» Івана Котляревського','Нова українська література'],['АРХІТЕКТУРА','Будинок з химерами','Модерн']].map((x,i)=><div className="culture-card" key={x[1]}><div className={'culture-visual visual-'+i}><Landmark size={34}/><span>ОБРАЗ {String(i+1).padStart(2,'0')}</span></div><div className="culture-copy"><span>{x[0]}</span><h3>{x[1]}</h3><p>{x[2]}</p></div></div>)}</div><p className="source-note">Зображення та картки пам’яток будуть доповнені перевіреними ілюстраціями з атрибуцією джерел.</p></>}
        {section==='dates'&&<><div className="page-intro"><div className="eyebrow">ХРОНОЛОГІЯ</div><h1>Дати й постаті</h1><p>Окремий простір для дат, історичних діячів і коротких повторень.</p></div><div className="feature-card"><h3>Перший набір для повторення</h3><div className="timeline"><div><b>882</b><span>Олег захопив Київ — традиційна дата об’єднання північного й південного центрів Русі.</span></div><div><b>988</b><span>Запровадження християнства як державної релігії Русі за Володимира Великого.</span></div><div><b>1199</b><span>Об’єднання Волині й Галичини Романом Мстиславичем.</span></div><div><b>1648</b><span>Початок Національно-визвольної війни під проводом Богдана Хмельницького.</span></div></div></div></>}
        {section==='tests'&&<><div className="page-intro"><div className="eyebrow">ПЕРЕВІР СЕБЕ</div><h1>Тестування</h1><p>Почни з обов’язкового мінімуму, а потім переходь до розширеної практики.</p></div><div className="test-modes"><button className={testMode==='base'?'selected':''} onClick={()=>{setTestMode('base');setFinished(false);setAnswers({})}}><span>01 · ОБОВ’ЯЗКОВИЙ</span><h3>Базовий рівень</h3><p>Коротка перевірка основних понять. Для демонстраційного набору поріг — 70%.</p></button><button className={testMode==='extended'?'selected':''} onClick={()=>{setTestMode('extended');setFinished(false);setAnswers({})}}><span>02 · ДОДАТКОВИЙ</span><h3>Розширений рівень</h3><p>Більше практики й різні формати завдань у наступних оновленнях.</p></button></div><div className="quiz"><div className="quiz-head"><div><div className="eyebrow">ДЕМОНСТРАЦІЙНИЙ ТЕСТ</div><h2>{testMode==='base'?'Базова перевірка':'Розширена практика'}</h2></div><span>{questionSet.length} завдання</span></div>{questionSet.map((q,i)=><div className="question" key={i}><b>{i+1}. {q.q}</b><div className="answers">{q.a.filter(Boolean).map((a,j)=><button className={answers[i]===j?'chosen':''} key={j} onClick={()=>{setAnswers(v=>({...v,[i]:j}));setFinished(false)}}>{String.fromCharCode(65+j)}. {a}</button>)}</div>{finished&&<div className={'explanation '+(answers[i]===q.correct?'right':'wrong')}>{answers[i]===q.correct?'Правильно. ':'Пояснення: '}{q.why}</div>}</div>)}<div className="quiz-actions"><button className="primary-btn" onClick={()=>setFinished(true)}>Перевірити відповіді <ChevronRight size={17}/></button>{finished&&<div className="score"><b>{score} / {questionSet.length}</b><span>{score/questionSet.length>=.7?'Порогове значення пройдено.':'Варто повторити матеріал і спробувати ще раз.'}</span></div>}</div></div></>}
        {section==='progress'&&<><div className="page-intro"><div className="eyebrow">ТВІЙ РЕЗУЛЬТАТ</div><h1>Мій прогрес</h1><p>Відстежуй, що вже опановано, і повертайся до тем, які потребують уваги.</p></div><div className="progress-panel"><div className="progress-number"><b>{Object.values(progress).filter(Boolean).length}</b><span>із 32 тем позначено пройденими</span></div><div className="progress-track"><i style={{width:(Object.values(progress).filter(Boolean).length/32*100)+'%'}}/></div><p>Прогрес зберігається в цьому браузері на цьому пристрої.</p></div><div className="feature-card"><h3>Порада для повторення</h3><p>Після кожної теми пройди тест, а через кілька днів повернися до карток, які було найважче пригадати.</p></div></>}
      </div>}
      <footer className="footer"><span>ІСТОРІЯ УКРАЇНИ · НМТ 2027</span><span>Навчальний проєкт. Матеріали перевіряються й доповнюються.</span></footer>
    </main>
  </div>
}
export default App;