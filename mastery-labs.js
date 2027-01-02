/* Original read/trace/review labs. No external runtime, account or coding required. */
window.MIMIR_LABS={
cloud:[
 {title:"Incident replay: timeout and duplicate writes",language:"Python (pseudocode)",code:`def submit(order):
    for attempt in range(3):
        try:
            return post("/orders", json=order, timeout=1)
        except Timeout:
            continue
# Each server call inserts a new order before returning its response.
`,prompt:"Trace what happens when the first request commits but the response is delayed. How many orders could exist after 3 timeouts? Inspect what a test should assert and which architecture change permits safe retry.",answer:"Up to three committed orders may exist. Timeout does not establish rollback. Give each operation a stable idempotency key, enforce unique durable key plus business effect atomically, and return the stored result on retry. Test delayed responses, concurrent duplicates, conflicting payload under same key, restart, and expiry. Avoid unbounded retries.",source:{name:"GeeksforGeeks: microservices resilience topics",url:"https://www.geeksforgeeks.org/system-design/top-microservices-interview-questions/"}},
 {title:"Configuration review: public storage bypass",language:"YAML (illustrative)",code:`application:
  auth: required
storage:
  objects:
    read_policy: anonymous
    write_policy: owner
network:
  app_endpoint: public
  object_endpoint: public`,prompt:"You review this proposed deployment. Can app authorization prevent direct object download? Identify the trust-boundary issue and design three negative tests.",answer:"No. The public object endpoint with anonymous read is an independent access path. Default deny storage access and authorize via scoped identities or bounded signed URLs. Test anonymous object GET, tenant A requesting tenant B's object, stale or expired grants, and direct requests skipping API. A valid app login test does not prove data-layer authorization."},
 {title:"Capacity experiment: autoscaling and the bottleneck",language:"Python",code:`def throughput(demand, replicas, db_cap):
    return min(demand, replicas * 120, db_cap)

for replicas in [2, 4, 8]:
    print(throughput(700, replicas, 360))`,prompt:"Predict all outputs. Why does the eight-replica deployment not outperform the four-replica deployment? Name two real measurements missing from this model.",answer:"240, 360, 360 requests/s. After database capacity becomes the limit, compute replicas do not increase nominal throughput. In reality check tail latency, queue depth, connection pool saturation, error rate, per-replica overhead and scaling lag. Test increasing app replicas and independently raising DB capacity."},
 {title:"Migration decision: downtime versus continuity",language:"Incident worksheet",code:`Current primary: VM database
Backup interval: 60 minutes
Replication lag: 12 seconds
Cutover target: managed database
Downtime budget: 3 minutes
Data-loss budget: 0 acknowledged writes`,prompt:"Can the team simply switch DNS after a snapshot? Outline the evidence required before cutover, then decide what should be tested in rollback.",answer:"No. A snapshot could lose acknowledged writes after its point. Need migration and replication status, a consistent cutover with write fencing or transaction-aware switchover, validation of counts/checksums and business invariants, access control, health checks and rollback plan. DNS caches and dual writers need attention. Rehearse cutover, failover, rollback, and prove no missing or duplicated acknowledged writes.",source:{name:"Community platform engineering interview discussion",url:"https://www.reddit.com/r/devops/comments/1hfgw4b/i_failed_the_last_round_of_a_platform_engineer/"}}
],
distributed:[
 {title:"Hotspot detector review: sustained pressure",language:"Python",code:`samples = [81, 70, 83, 91, 80]
threshold = 80
forecast = 79
k = 3
hot = sum(u >= threshold for u in samples) >= k
print(hot)`,prompt:"Predict the code output. Compare this with a strict above-threshold plus forecast condition. Which two distinctions create false triggers? Design a boundary suite.",answer:"Prints True (four values ≥80). Strictly above 80 gives three, satisfying history, but forecast 79 fails so the two-condition rule should not trigger. Equality and forecast enforcement are both material differences. Test exactly k values, equality, decreasing forecast, missing data, spike and sustained overload.",source:{name:"USENIX Sandpiper paper",url:"https://www.usenix.org/conference/nsdi-07/presentation/black-box-and-gray-box-strategies-virtual-machine-migration"}},
 {title:"Placement review: missing capacity dimension",language:"Python",code:`demand = (2, 8, 150) # cores, GB, Mb/s
hosts = {"A": (4, 6, 500), "B": (3, 12, 100),
         "C": (2, 9, 200)}
print([name for name, c in hosts.items()
       if c[0] >= demand[0]])`,prompt:"What does this print? Which hosts actually fit all three dimensions? Decide what additional conditions would matter before live migration.",answer:"Prints A, B, C. Only C fits all dimensions; A lacks memory, B lacks network. The test should compare every resource after reservations and include headroom, VM affinity, destination compatibility and migration bandwidth. Ranking alone cannot establish capacity."},
 {title:"Hypervisor boundary review: address translation",language:"Trace (conceptual)",code:`guest virtual page 9 -> guest physical page 3
EPT map: guest physical page 3 -> machine frame 71
machine frame 72 owned by other VM
Guest updates PTE: virtual page 9 -> guest physical page 4
EPT entry for guest physical page 4: unmapped`,prompt:"What must occur on the next access to page 9? Explain why guest physical address 4 is not automatically machine frame 4. Propose isolation tests.",answer:"Second-level translation cannot use an unmapped page, so access faults/exits according to architecture, and the VMM handles it according to policy. Guest physical and machine physical spaces are different. Validate unmapped accesses, denied permissions, invalid guest mappings, and cross-VM DMA restrictions in an authorized lab. No guest should access frame 72 merely by writing a guest PTE."},
 {title:"Migration experiment: dirty page rounds",language:"Python",code:`memory = 800
bandwidth = 200
dirty_rate = 100
remaining = memory
for _ in range(3):
    remaining = min(memory, remaining / bandwidth * dirty_rate)
    print(remaining)`,prompt:"Predict the three outputs. What changes if dirty_rate becomes 220? Is this a real guarantee of downtime?",answer:"400, 200, 100 MB in the simplified model. At 220 MB/s the capped result stays at 800, so no convergence is guaranteed. Distinct dirty pages, transfer overhead, stop criteria, device state and network reconfiguration matter. Measure actual pause time and transaction continuity."}
],
edge:[
 {title:"Offline buffer: predict a device outage",language:"Python",code:`capacity = 10
buffer = 0
dropped = 0
for incoming, uploaded in [(4,0),(5,0),(4,0),(3,6)]:
    buffer += incoming
    if buffer > capacity:
        dropped += buffer-capacity
        buffer = capacity
    buffer = max(0, buffer-uploaded)
print(buffer, dropped)`,prompt:"Predict final buffer and dropped units. Why might dropping newest data be unsafe? Define a more useful retention policy and tests.",answer:"After steps: 4,9,10,4 stored; drops 0,0,3,3, total 6. Choice of overflow policy depends on event priority, durability and freshness. Reserve space for alarms, age/priority-based eviction and explicit loss counters; test power loss, duplicate replay and clock skew."},
 {title:"Tail-latency investigation",language:"Python",code:`cloud_ms = [18,20,21,22,24,25,27,29,35,122]
edge_ms  = [28,29,30,31,32,33,34,35,36,39]
deadline = 40
for path in [cloud_ms, edge_ms]:
    print(sum(x <= deadline for x in path))`,prompt:"Predict deadline hits. The cloud mean may look attractive: which path is better for this deadline in the sample? What else is needed?",answer:"Cloud 9/10; edge 10/10. Means do not establish deadline compliance; collect a representative latency distribution under load and failures, missed-deadline rate, accuracy and availability. Ten samples are too few for a reliable p99 estimate."},
 {title:"Fleet deployment status: desired is not observed",language:"Python",code:`fleet = [
    {"desired": 3, "observed": 3, "healthy": True},
    {"desired": 3, "observed": 2, "healthy": True},
    {"desired": 3, "observed": 3, "healthy": False},
]
print(sum(x["desired"] == 3 for x in fleet))`,prompt:"Predict the value. How many nodes truly satisfy version plus health? Design a safer rollout gate.",answer:"Prints 3 but only one node both runs observed v3 and is healthy. Gate on observed version, health, relevant telemetry freshness and representative functional tests; include offline nodes and update/rollback policies."},
 {title:"Edge filter: preserve rare events",language:"Python",code:`samples = [20,21,20,80,19,20,21,20]
print(sum(samples)/len(samples))
print(max(samples))`,prompt:"Predict mean and max. A detector flags over 70. If only the mean is sent to cloud, is the event retained? What signal should be exported?",answer:"Mean 27.625, max 80. Threshold event is lost in aggregation if only mean is sent. Export event timestamp, peak and context window or local alert with selected raw evidence; test single-sample spikes, missing samples and noisy sensor behavior."}
],
algorithms:[
 {title:"Sorting trace: read an insertion pass",language:"Python",code:`a = [2,5,7,9,3]
x = a[-1]
i = len(a)-2
while i >= 0 and a[i] > x:
    a[i+1] = a[i]
    print(a)
    i -= 1
a[i+1] = x
print(a)`,prompt:"Predict the arrays printed at each shift, then final array. Explain why the initial prefix must already be sorted and why the temporary x is necessary.",answer:"[2,5,7,9,9], [2,5,7,7,9], [2,5,5,7,9], [2,3,5,7,9]. x retains the value displaced by shifting. The preceding sorted prefix allows the first value ≤x to identify insertion position. Test smallest/largest insertion, duplicate values, length one.",source:{name:"HackerRank: Insertion Sort – Part 1",url:"https://www.hackerrank.com/challenges/insertionsort1/problem"}},
 {title:"Read a first-feasible capacity solver",language:"Python",code:`weights = [4,2,5,3]
def feasible(cap):
    days, load = 1, 0
    for w in weights:
        if w > cap: return False
        if load+w > cap:
            days += 1
            load = 0
        load += w
    return days <= 2
lo, hi = max(weights), sum(weights)
while lo < hi:
    m = lo+(hi-lo)//2
    if feasible(m): hi = m
    else: lo = m+1
print(lo)`,prompt:"Trace midpoints and predicate results. What capacity is returned? Explain the greedy feasibility test and why monotonicity holds.",answer:"Bounds [5,14], m9 true (4+2,5+3), [5,9]; m7 false (6,5,3), [8,9]; m8 true, [8,8]. Prints 8. Packing as much ordered prefix as fits minimizes days for fixed capacity. Greater capacity cannot make an existing schedule infeasible. Test one day, one package, equal weights.",source:{name:"LeetCode 1011: Capacity to Ship Packages Within D Days",url:"https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/description/"}},
 {title:"Find the bug: binary search on work rate",language:"Python",code:`piles = [3,8,10]
h = 6
def enough(k):
    return sum(p//k for p in piles) <= h
print(enough(3))
print(enough(4))`,prompt:"Predict both boolean values. Which calculation understates required time? Calculate the true earliest feasible integer rate.",answer:"Buggy floor totals: 1+2+3=6 and 0+2+2=4; both print True. True hours use ceiling (p+k−1)//k: rate 3 needs 1+3+4=8, rate 4 needs 1+2+3=6, so earliest rate 4. Test pile smaller than rate, exact divisibility and near-boundary cases.",source:{name:"LeetCode 875: Koko Eating Bananas",url:"https://leetcode.com/problems/koko-eating-bananas/"}},
 {title:"Read a brute-force oracle for game states",language:"Python",code:`from functools import lru_cache
@lru_cache(None)
def wins(a,b):
    a,b=max(a,b),min(a,b)
    for k in range(1,(a-1)//b+1):
        if not wins(a-k*b,b):
            return True
    return False
print([wins(a,3) for a in range(1,8)])`,prompt:"Predict the seven booleans using the golden-ratio boundary, then compare against the recursive legal moves. What limitation makes this an oracle rather than a large-range solution?",answer:"[True,False,False,False,True,True,True]. For b=3, t=4, low band a≤1, high band a≥5. The recursion enumerates many safe moves and states; normalization and caching help but range counting with exact threshold is more scalable. Test equal inputs, divisibility and nearby Fibonacci ratios."},
 {title:"Code review: midpoint and termination",language:"Python (same logic in fixed-width languages)",code:`def first_true(lo, hi, good):
    while lo < hi:
        mid = (lo+hi)//2
        if good(mid): hi = mid
        else: lo = mid
    return lo`,prompt:"Assume good(4)=False, good(5)=True. Trace lo=4,hi=5. Identify the infinite-loop cause, then say how an input near the maximum signed integer can introduce another issue.",answer:"mid=4, good false sets lo=4, bounds never shrink. Use lo=mid+1 for a false midpoint; hi=mid for true with the closed bracket and known feasible high. In fixed width use lo+(hi−lo)//2 for ordered nonnegative bounds to avoid sum overflow. Test adjacent bounds, all-true, absent answer with explicit checking.",source:{name:"Stack Overflow: calculating mid in binary search",url:"https://stackoverflow.com/questions/6735259/calculating-mid-in-binary-search/63120905"}}
]
};
