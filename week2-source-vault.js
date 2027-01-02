/* Week 2 source recovery archive. Textbook consolidation remains pending. */
for(const l of window.MIMIR.lessons.filter(l=>l.week===2)){
 const archive={name:'Week 2 source recovery register',kind:'Staged material · textbook expansion pending',url:'sources/week2/README.md',focus:'Archived title and page mapping; distinguishes recovered sources from remaining gaps.'};
 tbAddResource(l,archive);
 if(l.course==='cloud')tbAddResource(l,{name:'Week 2 Cloud Computing standalone slides (165 pages)',kind:'Course-specific mirror · instructor/title checked',url:'sources/week2/slides/cloud-week2.pdf',focus:'Deployment models, virtualization, XML, web services and SOA. Consolidated reading still pending.'});
 if(l.course==='distributed')tbAddResource(l,{name:'Week 2 Cloud and Distributed Systems standalone slides (119 pages)',kind:'Course-specific mirror · instructor/title checked',url:'sources/week2/slides/distributed-week2.pdf',focus:'Server virtualization, SDN, data center networking, MPLS/B4/SWAN. Consolidated reading still pending.'});
 if(l.course==='algorithms')tbAddResource(l,{name:'Simple Skewness — source text (22 pages)',kind:'Extract from user-provided NPTEL course book',url:'sources/week2/transcripts/algorithms.json',focus:'Fourth archived Week 2 lecture. The earlier three archived Week 2 lectures are already available as supplementary Week 1 chapters. New illustrated Simple Skewness lesson pending.'});
}
