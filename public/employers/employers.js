(() => {
  const select = s => document.querySelector(s);
  const goals = [...document.querySelectorAll('.goal-pick button')];
  goals.forEach((button, i) => button.onclick = () => {
    goals.forEach((item, j) => {
      item.setAttribute('aria-pressed', i === j);
      document.getElementById(item.getAttribute('aria-controls')).hidden = i !== j;
    });
    select('.route-link').href = i ? '#hiring' : '#team-view';
    select('.route-link span').textContent = i ? 'Explore a candidate profile' : 'Explore the workforce overview';
  });

  const metrics = [
    ['Role readiness',48,72,'People who meet all the requirements of their current role.','Use this to decide which teams can take on new responsibilities.','spark'],
    ['Priority skill gaps',32,9,'People missing at least one skill your business considers critical.','Direct support to the gaps that put essential work at risk.','square'],
    ['Learning progress',5,84,'People who have completed their agreed learning path.','Check whether people still in training need more time or support.','flower'],
    ['Practical performance',56,83,'People who can complete a job-related task independently.','Compare results before and after training to see whether learning carries over to work.','burst']
  ];
  const periods = [...document.querySelectorAll('.period-pick button')];
  let current = 0, period = 1;
  const buttons = metrics.map(([label],i)=>{
    const button = document.createElement('button');
    button.innerHTML = '<span>'+label+'</span><span></span><i aria-hidden="true"></i>';
    button.onclick = ()=>{current=i;render()};
    select('.measures').append(button);
    return button;
  });
  // Each position has five distinct criteria, ordered by the stage at which they were demonstrated.
  const people = [
    ['Noor','Product Manager',6,3,5,['Customer research','Prioritisation','Roadmap planning','Success metrics','Stakeholder communication']],
    ['Sam','AI Product Builder',3,2,4,['Prototyping','Prompt design','Model integration','User testing','Launch planning']],
    ['Ari','Data Analyst',4,3,5,['Data quality','Visualisation','Presenting findings','SQL','Trend analysis']],
    ['Alex','AI Engineer',0,2,4,['Search','Model integration','Accuracy testing','App integration','Production monitoring']],
    ['Kim','QA Engineer',9,3,4,['Test design','Bug reporting','Regression testing','Test automation','Performance testing']],
    ['Robin','AI Agent Evaluator',7,2,3,['Scenario design','Tool use evaluation','Failure analysis','Safety checks','Evaluation automation']]
  ];
  const views = [...document.querySelectorAll('.view-pick button')];
  let selected = 0, showPeople = true;
  const rows = people.map(([name,role,id],i)=>{
    const tr = select('.roster tbody').insertRow();
    tr.innerHTML='<th scope="row"><button aria-controls="profile"><svg aria-hidden="true"><use href="#person'+id+'"/></svg>'+name+'</button></th><td>'+role+'</td><td><span class="skill-dots" aria-hidden="true"></span><span></span></td>';
    tr.onclick=()=>{selected=i;render()};
    return tr;
  });
  views.forEach((button,i)=>button.onclick=()=>{showPeople=i===0;render()});
  function renderPeople(){
    views.forEach((button,i)=>button.setAttribute('aria-pressed',showPeople===(i===0)));
    select('.roster').hidden=!showPeople;
    select('.measures').hidden=showPeople;
    select('.sample').textContent=showPeople?'Illustrative profiles. Each dot represents one skill required for the listed position.':'Illustrative figures for 100 employees. Actual results will vary.';
    rows.forEach((row,i)=>{
      const count=people[i][3+period];
      row.classList.toggle('chosen',i===selected);
      row.querySelector('button').setAttribute('aria-pressed',i===selected);
      row.querySelector('.skill-dots').innerHTML='<i class="met"></i>'.repeat(count)+'<i></i>'.repeat(5-count);
      row.querySelector('td:last-child span:last-child').textContent=count+' / 5';
    });
    const [name,role,id,before,after,skills]=people[selected];
    const count=period?after:before;
    select('.person-detail').innerHTML='<div class="profile-name"><svg aria-hidden="true"><use href="#person'+id+'"/></svg><div><h3>'+name+'</h3>'+role+'</div></div><strong>'+count+' / 5</strong><span>skills demonstrated</span><ul>'+skills.map((skill,i)=>'<li><span aria-hidden="true">'+(i<count?'●':'○')+'</span>'+skill+'</li>').join('')+'</ul><div class="skill-key">● Demonstrated　○ To develop</div>';
  }
  function render(){
    select('.person-detail').hidden=!showPeople;
    select('.metric-detail').hidden=showPeople;
    renderPeople();
    periods.forEach((button,i)=>button.setAttribute('aria-pressed',i===period));
    buttons.forEach((button,i)=>{
      const value=metrics[i][1+period];
      button.setAttribute('aria-pressed',i===current);
      button.children[1].textContent=value+'%';
      button.style.setProperty('--portion',value+'%');
    });
    const [label,before,after,meaning,action,shape]=metrics[current];
    const change=after-before;
    const summary=period ? Math.abs(change)+(change>0?' more':' fewer')+' employees than before training' : 'Before training';
    select('.metric-detail').innerHTML='<svg aria-hidden="true"><use href="#'+shape+'"/></svg><h3>'+label+'</h3><strong>'+(period?after:before)+'%</strong><span>'+summary+'</span><p>'+meaning+' '+action+'</p>';
  }
  periods.forEach((button,i)=>button.onclick=()=>{period=i;render()});
  render();

  const track = select('.proof-track');
  const stages = [...track.children];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      entries.forEach(entry=>entry.target.classList.toggle('lit',entry.isIntersecting));
    },{rootMargin:'-5% 0px -10% 0px'});
    stages.forEach((stage,i)=>{
      stage.style.setProperty('--delay',i*90+'ms');
      observer.observe(stage);
    });
  }
})();
