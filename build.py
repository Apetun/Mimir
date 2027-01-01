import json, pathlib, hashlib
p=pathlib.Path(__file__).parent
courses=[('cloud','Cloud Computing','12','106105167','Infrastructure, architecture, services and security','▦'),('distributed','Cloud & Distributed Systems','8','106104182','Virtualization, coordination, storage and messaging','⬡'),('edge','Edge Computing','8','106104449','Low-latency systems, IoT and edge intelligence','◉'),('algorithms','Competitive Programming','12','106106231','Algorithms, proofs and interview problem solving','⌘')]
course_data=[dict(id=i,name=n,weeks=int(w),url=f'https://nptel.ac.in/courses/{nid}?semester=jan2027',description=d,icon=ic) for i,n,w,nid,d,ic in courses]
source_defs={
'nist':('NIST cloud definition (SP 800-145)','https://csrc.nist.gov/pubs/sp/800/145/final','Read the five characteristics, service and deployment models.'),
'aws':('AWS Well-Architected Framework','https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html','Study the architectural pillars; compare requirements and trade-offs.'),
'shared':('AWS shared responsibility','https://docs.aws.amazon.com/wellarchitected/latest/framework/shared-responsibility.html','Compare customer and provider duties by service.'),
'kube':('Kubernetes concepts','https://kubernetes.io/docs/concepts/overview/','Understand declarative reconciliation, components and workloads.'),
'storage':('Kubernetes storage concepts','https://kubernetes.io/docs/concepts/storage/','Compare persistence and workload storage lifecycle.'),
'sched':('Kubernetes scheduler','https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/','Read how workload placement depends on filters and scores.'),
'auto':('Kubernetes workload autoscaling','https://kubernetes.io/docs/concepts/workloads/autoscaling/','Study scaling signals and controllers.'),
'openstack':('OpenStack software','https://www.openstack.org/software','Identify compute, network and storage components.'),
'cloudsim':('CloudSim repository','https://github.com/Cloudslab/cloudsim','Read README, model classes and example simulations; do not install blindly.'),
'primer':('System Design Primer','https://github.com/donnemartin/system-design-primer','Read the relevant design concept. Explain trade-offs; use sample designs as review.'),
'build':('Build Your Own X','https://github.com/codecrafters-io/build-your-own-x','Select related implementation tutorial. Read architecture and tests before coding.'),
'projects':('Project-Based Learning','https://github.com/practical-tutorials/project-based-learning','Browse projects related to this topic; choose one small walkthrough.'),
'cli':('The Art of Command Line','https://github.com/jlevy/the-art-of-command-line','Read diagnostics and CLI patterns relevant to troubleshooting.'),
'interview':('Coding Interview University','https://github.com/jwasham/coding-interview-university','Study the interview roadmap and relevant data-structure/algorithm sections.'),
'docker':('Docker: what is a container?','https://docs.docker.com/learn/content/what-is-a-container/','Compare isolation, lifecycle and images.'),
'raft':('Raft consensus: paper and resources','https://raft.github.io/','Read the paper or visualizations: election, log replication and safety.'),
'lamport':('Lamport: Time, Clocks and Ordering','https://research.cs.wisc.edu/areas/os/Qual/papers/lamport-clocks.pdf','Read happened-before and logical clocks; trace an example yourself.'),
'mapreduce':('Google MapReduce paper','https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/','Trace map/shuffle/reduce and task retries.'),
'mqtt':('MQTT specification','https://mqtt.org/mqtt-specification/','Review publish/subscribe and delivery semantics.'),
'kafka':('Apache Kafka documentation','https://kafka.apache.org/documentation/','Study topics, partitions, consumer groups and offsets.'),
'lambda':('AWS Lambda developer guide','https://docs.aws.amazon.com/lambda/latest/dg/welcome.html','Read event-driven execution, permissions and execution environments.'),
'binary':('CP-Algorithms: binary search','https://cp-algorithms.com/num_methods/binary_search.html','Compare invariant, bounds and arbitrary monotone predicate.'),
'dsu':('CP-Algorithms: disjoint set union','https://cp-algorithms.com/data_structures/disjoint_set_union.html','Read path compression, union by size and complexity.'),
'mst':('CP-Algorithms: Kruskal','https://cp-algorithms.com/graph/mst_kruskal.html','Study correctness and implementation.'),
'dijkstra':('CP-Algorithms: Dijkstra','https://cp-algorithms.com/graph/dijkstra.html','Read relaxation and nonnegative edge assumptions.'),
'flow':('CP-Algorithms: Edmonds-Karp','https://cp-algorithms.com/graph/edmonds_karp.html','Trace residual graph, augmentation and min-cut.'),
'dinic':('CP-Algorithms: Dinic','https://cp-algorithms.com/graph/dinic.html','Read level graph and blocking flow.'),
'dp':('CP-Algorithms: introduction to DP','https://cp-algorithms.com/dynamic_programming/intro-to-dp.html','Read memoization and bottom-up state transitions.'),
'knapsack':('CP-Algorithms: knapsack','https://cp-algorithms.com/dynamic_programming/knapsack.html','Check iteration direction for 0/1 vs complete knapsack.'),
'divdp':('CP-Algorithms: divide-and-conquer DP','https://cp-algorithms.com/dynamic_programming/divide-and-conquer-dp.html','Review recurrence and required optimization conditions.'),
'cses':('CSES Problem Set','https://cses.fi/problemset/','Use the relevant problem list. Trace and solve selectively, then compare approaches.'),
}
source_map={
'cloud':['nist shared primer','aws kube primer','aws kube projects','storage aws primer','sched auto primer','shared aws primer','openstack cloudsim projects','aws primer projects','sched auto cli','mapreduce kafka mqtt','lambda aws projects','aws primer build'],
'distributed':['docker nist cli','openstack primer cli','raft primer build','lamport raft primer','raft build primer','primer build storage','primer build interview','mapreduce kafka primer'],
'edge':['nist primer projects','kube primer projects','primer aws projects','lamport raft primer','kube sched openstack','docker kube storage','mqtt kafka projects','projects primer aws'],
'algorithms':['binary cses interview','cses interview projects','cses interview','dsu cses interview','mst cses interview','dijkstra cses interview','flow cses interview','dinic flow cses','dp cses interview','knapsack cses interview','dp cses interview','divdp cses interview']}
practice_problems={1:'Sorting and Searching: Distinct Numbers, Apartments, Factory Machines',2:'Sorting and Searching: Movie Festival, Ferris Wheel',3:'Sorting and Searching: Tasks and Deadlines, Stick Lengths',4:'Graph Algorithms: Road Construction, Road Building',5:'Graph Algorithms: Road Reparation',6:'Graph Algorithms: Shortest Routes I, High Score',7:'Graph Algorithms: Download Speed',8:'Graph Algorithms: School Dance, Distinct Routes',9:'Dynamic Programming: Dice Combinations, Minimizing Coins',10:'Dynamic Programming: Book Shop, Edit Distance',11:'Dynamic Programming: Removal Game, Elevator Rides; Tree Algorithms: Tree Matching',12:'Dynamic Programming: Projects, Array Description'}
lessons=[]
for line in (p/'curriculum.txt').read_text().splitlines():
    if not line.strip(): continue
    if line.startswith('# '):
        c,w,title=line[2:].split('|'); w=int(w); cid=f'{c}-{w:02}'
        course=next(x for x in course_data if x['id']==c)
        lesson=dict(id=cid,course=c,week=w,title=title,minutes=100 if w==1 else 75,level='Detailed foundation' if w==1 else 'Core study guide',notes=[],quiz=[],interviews=[],tasks=[],sources=[dict(name='NPTEL official course and lectures',url=course['url'],focus=f'Select Week {w}. Official lecture order, assignments and any released transcripts remain authoritative.',kind='Curriculum')])
        for key in source_map[c][w-1].split():
            name,url,focus=source_defs[key]; lesson['sources'].append(dict(name=name,url=url,focus=(practice_problems[w] if key=='cses' else focus),kind='Repository' if url.startswith('https://github.com') else 'Reading / practice'))
        lessons.append(lesson); continue
    fields=line.split('|'); kind=fields[0]
    if kind=='N':
        assert len(fields)==3,line;lesson['notes'].append(dict(title=fields[1],body=fields[2]))
    elif kind=='Q':
        assert len(fields)==7,line;_,q,correct,*rest=fields; distract=rest[:3]; explanation=rest[3]; idx=len(lesson['quiz']); options=[correct]+distract
        # Stable shuffle keeps correct answers spread, without coupling to browser state.
        options.sort(key=lambda opt:hashlib.sha256((lesson['id']+str(idx)+opt).encode()).hexdigest())
        lesson['quiz'].append(dict(id=f'{lesson["id"]}-q{idx+1}',question=q,options=options,answer=options.index(correct),explanation=explanation))
    elif kind=='I':
        assert len(fields)==3,line;lesson['interviews'].append(dict(id=f'{lesson["id"]}-i{len(lesson["interviews"])+1}',question=fields[1],answer=fields[2]))
    elif kind in ['T','C']:
        assert len(fields)==4,line;lesson['tasks'].append(dict(id=f'{lesson["id"]}-t{len(lesson["tasks"])+1}',title=fields[1],prompt=fields[2],answer=fields[3],kind='Walkthrough' if kind=='T' else 'Applied exercise'))
    else: raise ValueError(line)
assert len(lessons)==40
# Local original code walkthroughs, split by lesson id. Each is illustrative, not external code.
codes=json.loads((p/'examples.json').read_text()) if (p/'examples.json').exists() else {}
for l in lessons:
    l['code']=codes.get(l['id'],[])
    assert len(l['notes'])>=3 and len(l['quiz'])>=3 and len(l['interviews'])>=3 and len(l['tasks'])==2
resources=[dict(name=n,url=u,focus=f,kind='Repository' if 'github.com' in u else 'Reading / practice') for n,u,f in source_defs.values()]
data=dict(courses=course_data,lessons=lessons,resources=resources)
(p/'curriculum.js').write_text('window.MIMIR = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
print('Lessons',len(lessons),'MCQs',sum(len(x['quiz']) for x in lessons),'interviews',sum(len(x['interviews']) for x in lessons),'tasks',sum(len(x['tasks']) for x in lessons),'code examples',sum(len(x['code']) for x in lessons),'source maps',sum(len(x['sources']) for x in lessons))
