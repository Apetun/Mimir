import json
examples={}
def add(id,title,lang,code,prompt,answer):examples.setdefault(id,[]).append(dict(title=title,language=lang,code=code.strip(),prompt=prompt,answer=answer))
add('cloud-01','Calculate elastic capacity','python','''def cost(hours, instances, price=0.10):
    return hours * instances * price
fixed = cost(24, 3)
elastic = cost(8, 3) + cost(16, 1)
print(round(fixed - elastic, 2))''','Predict output and identify what real costs are omitted.','3.2. Ignore storage, egress, managed services, commitments, overhead and timing of scaling.')
add('cloud-02','Health-aware routing','python','''def choose(nodes, request_id):
    live = [n for n in nodes if n['ready']]
    if not live:
        return None
    return live[request_id % len(live)]['name']''','What if a node becomes unhealthy just after selection?','A readiness snapshot is stale. Use bounded retry only when safe, health checks, timeouts, and handle no targets.')
add('cloud-03','Reconcile desired replicas','python','''def reconcile(desired, observed):
    delta = desired - observed
    if delta > 0:
        return ('create', delta)
    if delta < 0:
        return ('remove', -delta)
    return ('noop', 0)''','Trace desired=3 with observed=1 then 3; why is repeated actual execution harder?','Create 2, then noop. Real control loops handle stale observations, failed creates, resource identity and idempotent reconciliation.')
add('cloud-04','Idempotent object keys','python','''import hashlib

def object_key(data):
    return hashlib.sha256(data).hexdigest()

print(object_key(b'hello') == object_key(b'hello'))''','Does a content-addressed key alone grant safe tenant isolation?','True; no. Include authorization, scoped namespace and access policy. Equal content hash does not imply shared authorization.')
add('cloud-05','Naive autoscaler','python','''def target(current, utilization):
    if utilization > 0.75:
        return current + 1
    if utilization < 0.30:
        return max(1, current - 1)
    return current''','Why might this oscillate or lag?','Thresholds alone ignore metric delay, startup time, min/max capacity, stabilization windows and backlog; test bursts and steady load.')
add('cloud-06','Object ownership guard','python','''def read_document(user, doc):
    if doc['tenant'] != user['tenant']:
        raise PermissionError('forbidden')
    if 'read' not in user['permissions']:
        raise PermissionError('forbidden')
    return doc['content']''','Which negative tests should accompany this function?','Cross-tenant guessed ID, same tenant missing read permission, revoked identity, wrong object ID, missing tenant and data leakage through errors/logs. Real policy may also require object owner and role scopes.')
add('cloud-07','Simple simulation','python','''def simulate(demand, capacity):
    served = [min(d, capacity) for d in demand]
    return sum(served), sum(d - s for d,s in zip(demand, served))
print(simulate([2,9,4], 5))''','Predict served and unserved; what limits realism?','(11,4). It ignores queues, service time, startup, failure, concurrency and costs.')
add('cloud-08','Offloading decision','python','''def choose(local, uplink, queue, remote, return_ms):
    estimated = uplink + queue + remote + return_ms
    return 'edge' if local <= estimated else 'cloud' ''','What if cloud looks faster but network is unstable?','Model tail and failure probability, deadlines, privacy, energy and fallback; mean latency is insufficient.')
add('cloud-09','Capacity-aware placement','python','''def place(hosts, requested):
    for name, free in hosts.items():
        if free >= requested:
            return name
    return None
print(place({'h1': 4,'h2': 9}, 6))''','What result and what constraints are missing?','h2. Check memory/CPU/I/O dimensions, failure domains, affinity, reservations and race-safe allocation.')
add('cloud-10','Dedup before aggregate','python','''events = [('a',20),('b',30),('b',30),('c',40)]
seen = {}
for event_id, value in events:
    seen.setdefault(event_id, value)
print(sum(seen.values()) / len(seen))''','Predict result. What if duplicate ID contains different values?','30.0; treat inconsistent payloads as data quality/identity problems, alert and apply explicit conflict rules rather than silently accept.')
add('cloud-11','Idempotency concept','python','''def handle(event_id, ledger):
    if event_id in ledger:
        return ledger[event_id]
    result = {'status':'processed'}
    ledger[event_id] = result
    return result''','Why is this unsafe for concurrent production executions?','In-memory ledger is not durable or shared; check-then-write race. Use durable atomic conditional write/transaction and coordinate external effects.')
add('cloud-12','Bounded retry policy','python','''def delay(attempt, base=0.2, cap=5):
    return min(cap, base * (2 ** attempt))
print([delay(a) for a in range(5)])''','What else is needed for production retry?','[0.2,0.4,0.8,1.6,3.2]; add jitter, overall deadline, max attempts, retryable error classification, idempotency and metrics.')
add('distributed-01','Pre-copy convergence model','python','''remaining = 1000  # MB, simplified discrete transfer
bandwidth, dirty_rate = 400, 200
for _ in range(3):
    remaining = remaining / bandwidth * dirty_rate
    print(remaining)''','Trace remaining and explain simplifications.','500, 250, 125 MB. Real systems track unique dirty pages, transfer overheads, nonlinear workload and final pause.')
add('distributed-02','Subnet membership check','python','''from ipaddress import ip_address, ip_network
network = ip_network('10.0.1.0/24')
for address in ['10.0.1.7', '10.0.2.7']:
    print(ip_address(address) in network)''','Is same CIDR sufficient for connectivity?','True then False. Actual routes, security policies, overlay isolation and listener matter.')
add('distributed-03','Fencing a stale leader','python','''class Resource:
    epoch = 0
    def write(self, token, value):
        if token < self.epoch:
            return 'rejected'
        self.epoch = token
        self.value = value
        return 'ok' ''','Trace write(2,"b"), then write(1,"a"). Where must checks occur?','ok then rejected; resource must atomically validate monotonic unique tokens. Real persistence and authorization required.')
add('distributed-04','Lamport receive rule','python','''def receive(local, remote):
    return max(local, remote) + 1
print(receive(7,2))''','Does timestamp 8 mean wall-clock second 8?','8; no, logical ordering only, not physical duration.')
add('distributed-05','Majority quorum','python','''def has_quorum(votes, members):
    return len(set(votes) & set(members)) > len(set(members))//2
print(has_quorum([1,2,2,3],[1,2,3,4,5]))''','Why deduplicate and restrict votes to members?','True (3 distinct). Repeated votes or non-members must not inflate quorum. This alone does not implement consensus or voting terms.')
add('distributed-06','Replica-quorum arithmetic','python','''def intersects(n, r, w):
    return r + w > n
print(intersects(5, 2, 3), intersects(5, 3, 3))''','Why is intersection not a full linearizability proof?','False, True. Versions, concurrent writes/read repair, membership changes and failure model also matter.')
add('distributed-07','Ring lookup','python','''from bisect import bisect_left
nodes = [10, 40, 70]
def owner(key):
    i = bisect_left(nodes, key)
    return nodes[i % len(nodes)]
print(owner(50), owner(90))''','Trace outputs and what happens with no nodes.','70 and 10. Empty ring must be explicitly handled; real DHT includes routing, replication and churn.')
add('distributed-08','Map and reduce locally','python','''from collections import Counter
parts = ['a b a', 'b c']
partial = [Counter(p.split()) for p in parts]
total = Counter()
for result in partial:
    total.update(result)
print(dict(total))''','Identify map and reduce; where is network shuffle?','Map counts each input, reduce sums grouped counts: a2,b2,c1. Local example omits physical shuffle/partition and worker retries.')
add('edge-01','Latency budget','python','''cloud = {'rtt':70, 'compute':8}
edge = {'rtt':4, 'compute':22}
print(sum(cloud.values()), sum(edge.values()))''','Predict, then identify missing latency contributors.','78 and 26ms. Include queueing, setup, sensing, serialization, jitter and tail behavior.')
add('edge-02','Bounded offline buffer','python','''from collections import deque
buffer = deque(maxlen=3)
for event in [1,2,3,4]:
    buffer.append(event)
print(list(buffer))''','Which event disappears and why is explicit loss policy needed?','[2,3,4], oldest dropped. Need durability, drop metrics, priority/expiry policy, and validation of business requirements.')
add('edge-03','Deadline classifier','python','''def deadline_ok(samples, budget):
    return sum(t <= budget for t in samples) / len(samples)
print(deadline_ok([5,7,11,12,8], 10))''','Is this sufficient for safety-critical operation?','0.6; no. Deadline distribution, failure handling, fail-safe behavior and stringent verified requirements matter.')
add('edge-04','Detect missing sequence','python','''seq = [1,2,4,4,5]
seen = set(seq)
missing = set(range(min(seen),max(seen)+1)) - seen
print(missing)''','What do duplicates and gaps imply?','{3}; duplicate 4 may be retry. Gap may be delayed/lost event; sequence resets and source identity need tracking.')
add('edge-05','Priority capacity','python','''available = 8
critical = 3
best_effort = [4,4]
for demand in best_effort:
    granted = min(demand, available-critical)
    available -= granted
    print(granted)''','Trace and explain resource assumptions.','4,1. Reserves 3 for critical tasks; real scheduler must enforce isolation, fairness and multiple resource types.')
add('edge-06','Read Kubernetes workload spec','yaml','''apiVersion: apps/v1
kind: Deployment
metadata:
  name: example
spec:
  replicas: 2
  selector:
    matchLabels: {app: example}
  template:
    metadata:
      labels: {app: example}
    spec:
      containers:
        - name: web
          image: nginx:1.27
          resources:
            requests: {cpu: 100m, memory: 64Mi}''','What is desired replica count? Which fields select pods? What is missing for robust operations?','2; selector matches template labels. Add readiness, appropriate limits, Service, pinned vetted image, security context, monitoring and persistence if needed. Illustrative, not deployment-ready.')
add('edge-07','Message deduplication','python','''def consume(event, seen):
    key = (event['device'], event['seq'])
    if key in seen:
        return 'duplicate'
    seen.add(key)
    return 'accepted' ''','Why is set-based dedup insufficient after crash?','Set is ephemeral and not atomic with durable business effect. Persist IDs with retention and transaction/conditional update; handle device reboot IDs.')
add('edge-08','Confusion matrix metrics','python','''tp,fp,fn,tn = 90,10,30,870
precision = tp/(tp+fp)
recall = tp/(tp+fn)
print(precision, recall)''','Which metric flags missed positives?','Precision .90, recall .75; 25% of positives missed, important for hazards. Use domain-specific risk evaluation; never rely on accuracy alone.')
add('algorithms-01','Lower bound and monotone search','python','''def lower_bound(a, target):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = lo + (hi - lo)//2
        if a[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo
print(lower_bound([1,2,2,4,8],2))''','Trace lo/hi/mid and explain why it terminates; test empty input and target beyond end.','1; interval strictly shrinks. For empty array return 0; target beyond end returns n. Requires sorted order.')
add('algorithms-02','Interval scheduling','python','''def schedule(intervals):
    chosen = []
    end = float('-inf')
    for a,b in sorted(intervals,key=lambda x:x[1]):
        if a >= end:
            chosen.append((a,b))
            end = b
    return chosen''','Which proof supports sorting by finish? What if weighted?','Exchange earliest finishing interval into optimum; compatible remainder remains feasible. Weighted objective does not preserve greedy choice in general.')
add('algorithms-03','Huffman merge cost','python','''import heapq
def merge_cost(weights):
    heapq.heapify(weights)
    cost = 0
    while len(weights)>1:
        total=heapq.heappop(weights)+heapq.heappop(weights)
        cost += total
        heapq.heappush(weights,total)
    return cost
print(merge_cost([2,3,7,9]))''','Predict cost and spot a caller-visible side effect.','38; heapify and pops mutate input list. Copy list if caller requires original.')
add('algorithms-04','Union-find','python','''class DSU:
    def __init__(self,n):
        self.p=list(range(n)); self.size=[1]*n
    def find(self,x):
        while self.p[x]!=x:
            self.p[x]=self.p[self.p[x]]
            x=self.p[x]
        return x
    def union(self,a,b):
        a,b=self.find(a),self.find(b)
        if a==b: return False
        if self.size[a]<self.size[b]: a,b=b,a
        self.p[b]=a; self.size[a]+=self.size[b]
        return True''','What does returning False mean? Trace repeated union.','Already same component, so no merge. Avoids changing component count and size twice.')
add('algorithms-05','Kruskal with DSU','python','''def kruskal(n,edges):
    d=DSU(n)  # previous lesson
    tree=[]
    for w,u,v in sorted(edges):
        if d.union(u,v):
            tree.append((w,u,v))
    return tree''','What is missing if caller demands spanning tree?','Check len(tree)==n-1 for connected nonempty graph, otherwise report forest/no spanning tree. Total weight=sum weights.')
add('algorithms-06','Heap-based Dijkstra','python','''from heapq import heappush,heappop
def dijkstra(adj,src):
    dist=[float('inf')]*len(adj)
    dist[src]=0; heap=[(0,src)]
    while heap:
        d,u=heappop(heap)
        if d!=dist[u]: continue
        for v,w in adj[u]:
            nd=d+w
            if nd<dist[v]:
                dist[v]=nd; heappush(heap,(nd,v))
    return dist''','Why skip stale heap entries? Which weights are allowed?','A later relaxation may insert better distance; stale entries waste work. Require nonnegative weights for Dijkstra guarantees.')
add('algorithms-07','Residual augmentation','python','''def augment(residual,path):
    edges=list(zip(path,path[1:]))
    delta=min(residual[u][v] for u,v in edges)
    for u,v in edges:
        residual[u][v]-=delta
        residual[v][u]+=delta
    return delta''','What assumptions are needed for this helper?','Path valid, positive residual, simple path, reverse slots exist; solver must search from s to t and maintain residual matrix. This is only augmentation helper.')
add('algorithms-08','Merge helper','python','''def merge(a,b):
    i=j=0; result=[]
    while i<len(a) and j<len(b):
        if a[i]<=b[j]:
            result.append(a[i]); i+=1
        else:
            result.append(b[j]); j+=1
    return result+a[i:]+b[j:]''','What invariant ensures correctness and why choose left on ties?','Result holds smallest consumed values in order; next is smaller front. Choosing left on ties preserves relative order across split if left precedes right.')
add('algorithms-09','Minimum coin dynamic program','python','''def min_coins(coins,target):
    dp=[0]+[float('inf')]*target
    for x in range(1,target+1):
        for c in coins:
            if 0<c<=x:
                dp[x]=min(dp[x],1+dp[x-c])
    return dp[target]''','Trace [1,3,4],6; what if no reachable solution?','2; infinity indicates impossible. Define caller behavior and input validation.')
add('algorithms-10','0/1 knapsack, space optimized','python','''def knapsack(items,W):
    dp=[0]*(W+1)
    for weight,value in items:
        for w in range(W, weight-1, -1):
            dp[w]=max(dp[w],dp[w-weight]+value)
    return dp[W]''','Why descending? What if exact total weight is required?','Avoid reuse of current item. Exact weight requires dp[0]=0 and other unreachable sentinel, check transitions.')
add('algorithms-11','Tree independent set','python','''def dfs(u,parent,adj):
    take,skip=1,0
    for v in adj[u]:
        if v==parent: continue
        child_take,child_skip=dfs(v,u,adj)
        take += child_skip
        skip += max(child_take,child_skip)
    return take,skip''','Why does parent guard suffice for tree but not general graph?','Tree has unique paths and no cycles. General graph may revisit nodes and child subproblems overlap; recurrence invalid for graph.')
add('algorithms-12','Weighted interval scheduling','python','''from bisect import bisect_right
def weighted(intervals):
    jobs=sorted(intervals,key=lambda x:x[1])
    ends=[b for a,b,v in jobs]
    dp=[0]*(len(jobs)+1)
    for i,(a,b,v) in enumerate(jobs):
        p=bisect_right(ends,a,0,i)
        dp[i+1]=max(dp[i],v+dp[p])
    return dp[-1]''','Why restrict binary search to prior jobs? What if endpoints touch?','Prior jobs ensure smaller DP state and no self-reference. With half-open intervals, finish≤start compatible; bisect_right gives count of eligible predecessors.')
open('examples.json','w').write(json.dumps(examples,ensure_ascii=False,indent=2))
