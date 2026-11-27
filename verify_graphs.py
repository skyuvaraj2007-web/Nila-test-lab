def has_cycle_undirected(v, edges):
    from collections import defaultdict
    adj = defaultdict(list)
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    vis = set()
    def dfs(u, p):
        vis.add(u)
        for nxt in adj[u]:
            if nxt == p:
                continue
            if nxt in vis:
                return True
            if dfs(nxt, u):
                return True
        return False
    for i in range(1, v + 1):
        if i not in vis:
            if dfs(i, 0):
                return True
    return False

graphs = [
    ("4 4\n1 2\n2 3\n3 4\n4 1", "YES"),
    ("3 2\n1 2\n2 3", "NO"),
    ("6 4\n1 2\n3 4\n4 5\n5 3", "YES"),
    ("2 1\n1 2", "NO"),
    ("5 3\n1 2\n3 4\n4 5", "NO"),
    ("5 5\n1 2\n2 3\n3 4\n4 5\n5 2", "YES"),
    ("4 3\n1 2\n1 3\n1 4", "NO")
]

for g_str, exp in graphs:
    lines = g_str.split('\n')
    v, e = map(int, lines[0].split())
    edges = [tuple(map(int, l.split())) for l in lines[1:]]
    act = "YES" if has_cycle_undirected(v, edges) else "NO"
    print(f"Graph V={v}, E={e}: Actual={act}, Expected={exp} -> Match: {act == exp}")
