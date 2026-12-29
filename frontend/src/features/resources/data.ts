import type { CuratedResource, StartStep, TopicItem } from "./types";

export const START_STEPS: StartStep[] = [
  {
    step: 1,
    title: "Learn language basics",
    description:
      "Most competitive programmers use C++ for its speed and standard library, though Python also works to start. Cover loops, arrays, functions, sorting, and fast I/O.",
    links: [
      { label: "Learn C++", href: "https://www.learncpp.com/", external: true },
      { label: "cppreference", href: "https://en.cppreference.com/", external: true },
    ],
  },
  {
    step: 2,
    title: "Solve your first problems",
    description:
      "Begin with CSES Introductory Problems or low-rated implementation problems on Codeforces to get used to constraints, edge cases, and judging verdicts.",
    links: [
      { label: "CSES Problem Set", href: "https://cses.fi/problemset/", external: true },
      { label: "Codeforces Problemset", href: "https://codeforces.com/problemset", external: true },
    ],
  },
  {
    step: 3,
    title: "Join your first contest",
    description:
      "Enter an AtCoder Beginner Contest or a Codeforces Div. 3 or Div. 4 round. Focus on reading statements carefully and submitting clean solutions under a clock.",
    links: [
      { label: "AtCoder Contests", href: "https://atcoder.jp/contests/", external: true },
      { label: "Codeforces Contests", href: "https://codeforces.com/contests", external: true },
    ],
  },
  {
    step: 4,
    title: "Upsolve after each round",
    description:
      "After a contest ends, read the editorial for the next one or two problems you missed, implement them yourself, and check past club events for write-ups.",
    links: [
      { label: "USACO Guide", href: "https://usaco.guide/", external: true },
      { label: "Past ANCC contests", to: "/events", external: false },
    ],
  },
];

export const TOPICS: TopicItem[] = [
  {
    id: "complexity",
    title: "Time & space complexity",
    level: "beginner",
    description: "Estimate operation counts and memory usage from input constraints before writing code.",
    links: [
      { label: "USACO Guide: Bronze", href: "https://usaco.guide/bronze/", external: true },
      { label: "Competitive Programmer's Handbook (PDF)", href: "https://cses.fi/book/book.pdf", external: true },
    ],
  },
  {
    id: "sorting",
    title: "Sorting & custom comparators",
    level: "beginner",
    description: "Use built-in sorts, custom ordering rules, and coordinate compression to simplify problems.",
    links: [
      { label: "Competitive Programmer's Handbook (PDF)", href: "https://cses.fi/book/book.pdf", external: true },
      { label: "CSES Problem Set", href: "https://cses.fi/problemset/", external: true },
      { label: "Codeforces: sortings", href: "https://codeforces.com/problemset?tags=sortings", external: true },
    ],
  },
  {
    id: "prefix-sums",
    title: "Prefix sums & difference arrays",
    level: "beginner",
    description: "Answer static range sum queries and apply batch range updates in linear preprocessing time.",
    links: [
      { label: "USACO Guide: Silver", href: "https://usaco.guide/silver/", external: true },
      { label: "CSES Problem Set", href: "https://cses.fi/problemset/", external: true },
    ],
  },
  {
    id: "two-pointers",
    title: "Two pointers & sliding window",
    level: "beginner",
    description: "Scan sorted arrays or contiguous subarrays in linear time by advancing two index bounds.",
    links: [
      { label: "USACO Guide: Silver", href: "https://usaco.guide/silver/", external: true },
      {
        label: "Codeforces: two pointers",
        href: "https://codeforces.com/problemset?tags=two+pointers",
        external: true,
      },
    ],
  },
  {
    id: "binary-search",
    title: "Binary search",
    level: "beginner",
    description: "Search sorted data and monotonic answer spaces to cut problem size in half each step.",
    links: [
      { label: "USACO Guide: Silver", href: "https://usaco.guide/silver/", external: true },
      {
        label: "Codeforces: binary search",
        href: "https://codeforces.com/problemset?tags=binary+search",
        external: true,
      },
      { label: "Codeforces EDU", href: "https://codeforces.com/edu/courses", external: true },
    ],
  },
  {
    id: "greedy",
    title: "Greedy algorithms",
    level: "beginner",
    description: "Make locally optimal choices and justify them with invariants or exchange arguments.",
    links: [
      { label: "USACO Guide: Silver", href: "https://usaco.guide/silver/", external: true },
      { label: "Codeforces: greedy", href: "https://codeforces.com/problemset?tags=greedy", external: true },
    ],
  },
  {
    id: "number-theory",
    title: "Basic number theory",
    level: "beginner",
    description: "Work with divisibility, Euclidean GCD, binary exponentiation, and the sieve of Eratosthenes.",
    links: [
      {
        label: "cp-algorithms: Binary Exponentiation",
        href: "https://cp-algorithms.com/algebra/binary-exp.html",
        external: true,
      },
      {
        label: "cp-algorithms: Euclidean Algorithm",
        href: "https://cp-algorithms.com/algebra/euclid-algorithm.html",
        external: true,
      },
      {
        label: "cp-algorithms: Sieve of Eratosthenes",
        href: "https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html",
        external: true,
      },
    ],
  },
  {
    id: "bfs-dfs",
    title: "BFS & DFS",
    level: "intermediate",
    description: "Traverse graphs and grids to find connected components, cycles, and bipartite partitions.",
    links: [
      {
        label: "cp-algorithms: BFS",
        href: "https://cp-algorithms.com/graph/breadth-first-search.html",
        external: true,
      },
      { label: "cp-algorithms: DFS", href: "https://cp-algorithms.com/graph/depth-first-search.html", external: true },
      { label: "CSES Problem Set", href: "https://cses.fi/problemset/", external: true },
    ],
  },
  {
    id: "dp-basics",
    title: "Dynamic programming basics",
    level: "intermediate",
    description: "Model overlapping subproblems using states, transitions, memoization, and bottom-up tables.",
    links: [
      { label: "AtCoder Educational DP Contest", href: "https://atcoder.jp/contests/dp", external: true },
      {
        label: "cp-algorithms: Intro to DP",
        href: "https://cp-algorithms.com/dynamic_programming/intro-to-dp.html",
        external: true,
      },
      { label: "Codeforces: dp", href: "https://codeforces.com/problemset?tags=dp", external: true },
    ],
  },
  {
    id: "shortest-paths",
    title: "Shortest paths",
    level: "intermediate",
    description: "Compute minimum distances using BFS, Dijkstra for non-negative weights, and Bellman-Ford.",
    links: [
      { label: "cp-algorithms: Dijkstra", href: "https://cp-algorithms.com/graph/dijkstra.html", external: true },
      {
        label: "cp-algorithms: Bellman-Ford",
        href: "https://cp-algorithms.com/graph/bellman_ford.html",
        external: true,
      },
      {
        label: "Codeforces: shortest paths",
        href: "https://codeforces.com/problemset?tags=shortest+paths",
        external: true,
      },
    ],
  },
  {
    id: "dsu-mst",
    title: "DSU & minimum spanning trees",
    level: "intermediate",
    description: "Maintain dynamic connectivity with union-find and build spanning trees with Kruskal's algorithm.",
    links: [
      {
        label: "cp-algorithms: DSU",
        href: "https://cp-algorithms.com/data_structures/disjoint_set_union.html",
        external: true,
      },
      {
        label: "cp-algorithms: Kruskal's MST",
        href: "https://cp-algorithms.com/graph/mst_kruskal.html",
        external: true,
      },
      { label: "Codeforces: dsu", href: "https://codeforces.com/problemset?tags=dsu", external: true },
    ],
  },
  {
    id: "topo-scc",
    title: "Topological sort & SCC",
    level: "intermediate",
    description: "Order directed acyclic graphs and decompose directed graphs into strongly connected components.",
    links: [
      {
        label: "cp-algorithms: Topological Sort",
        href: "https://cp-algorithms.com/graph/topological-sort.html",
        external: true,
      },
      {
        label: "cp-algorithms: Strongly Connected Components",
        href: "https://cp-algorithms.com/graph/strongly-connected-components.html",
        external: true,
      },
    ],
  },
  {
    id: "segment-trees",
    title: "Segment trees & range queries",
    level: "intermediate",
    description: "Handle point or range updates and queries with segment trees, Fenwick trees, and sparse tables.",
    links: [
      {
        label: "cp-algorithms: Segment Tree",
        href: "https://cp-algorithms.com/data_structures/segment_tree.html",
        external: true,
      },
      {
        label: "cp-algorithms: Fenwick Tree",
        href: "https://cp-algorithms.com/data_structures/fenwick.html",
        external: true,
      },
      {
        label: "cp-algorithms: Sparse Table",
        href: "https://cp-algorithms.com/data_structures/sparse-table.html",
        external: true,
      },
    ],
  },
  {
    id: "trees-lca",
    title: "Trees & LCA",
    level: "intermediate",
    description: "Run tree traversals and subtree DP, and answer lowest common ancestor queries via binary lifting.",
    links: [
      { label: "cp-algorithms: LCA", href: "https://cp-algorithms.com/graph/lca.html", external: true },
      {
        label: "cp-algorithms: Binary Lifting",
        href: "https://cp-algorithms.com/graph/lca_binary_lifting.html",
        external: true,
      },
      { label: "Codeforces: trees", href: "https://codeforces.com/problemset?tags=trees", external: true },
    ],
  },
  {
    id: "strings",
    title: "String algorithms",
    level: "advanced",
    description: "Match and compare strings efficiently using rolling hashes, prefix function (KMP), and Z-function.",
    links: [
      {
        label: "cp-algorithms: String Hashing",
        href: "https://cp-algorithms.com/string/string-hashing.html",
        external: true,
      },
      {
        label: "cp-algorithms: Prefix Function",
        href: "https://cp-algorithms.com/string/prefix-function.html",
        external: true,
      },
      { label: "cp-algorithms: Z-function", href: "https://cp-algorithms.com/string/z-function.html", external: true },
    ],
  },
  {
    id: "bitmask-dp",
    title: "Bitmask DP",
    level: "advanced",
    description: "Encode subsets as bitmasks to solve problems with small exponential state spaces.",
    links: [
      { label: "USACO Guide: Gold", href: "https://usaco.guide/gold/", external: true },
      { label: "Codeforces: bitmasks", href: "https://codeforces.com/problemset?tags=bitmasks", external: true },
    ],
  },
  {
    id: "combinatorics",
    title: "Combinatorics & counting",
    level: "advanced",
    description: "Compute factorials, modular inverses, binomial coefficients, and inclusion-exclusion sums.",
    links: [
      {
        label: "cp-algorithms: Binomial Coefficients",
        href: "https://cp-algorithms.com/combinatorics/binomial-coefficients.html",
        external: true,
      },
      {
        label: "Codeforces: combinatorics",
        href: "https://codeforces.com/problemset?tags=combinatorics",
        external: true,
      },
    ],
  },
  {
    id: "flows",
    title: "Network flows & matching",
    level: "advanced",
    description: "Model capacity constraints, min-cut problems, and bipartite matching with Dinic and Edmonds-Karp.",
    links: [
      { label: "cp-algorithms: Dinic's Algorithm", href: "https://cp-algorithms.com/graph/dinic.html", external: true },
      {
        label: "cp-algorithms: Edmonds-Karp",
        href: "https://cp-algorithms.com/graph/edmonds_karp.html",
        external: true,
      },
      { label: "Codeforces: flows", href: "https://codeforces.com/problemset?tags=flows", external: true },
    ],
  },
  {
    id: "geometry",
    title: "Computational geometry",
    level: "advanced",
    description: "Apply vector cross products, orientation tests, polygon area formulas, and convex hull algorithms.",
    links: [
      {
        label: "cp-algorithms: Basic Geometry",
        href: "https://cp-algorithms.com/geometry/basic-geometry.html",
        external: true,
      },
      {
        label: "cp-algorithms: Convex Hull",
        href: "https://cp-algorithms.com/geometry/convex-hull.html",
        external: true,
      },
      { label: "Codeforces: geometry", href: "https://codeforces.com/problemset?tags=geometry", external: true },
    ],
  },
  {
    id: "fft",
    title: "FFT & convolutions",
    level: "advanced",
    description: "Multiply polynomials and evaluate sequence convolutions quickly using the Fast Fourier Transform.",
    links: [
      { label: "cp-algorithms: FFT", href: "https://cp-algorithms.com/algebra/fft.html", external: true },
      { label: "Codeforces: fft", href: "https://codeforces.com/problemset?tags=fft", external: true },
    ],
  },
];

export const PROBLEM_SETS: CuratedResource[] = [
  {
    title: "CSES Problem Set",
    description: "Compact collection of standard problems across graphs, DP, trees, range queries, and math.",
    href: "https://cses.fi/problemset/",
    kind: "Core set",
  },
  {
    title: "Codeforces Problemset",
    description: "Large searchable archive filterable by topic tag and difficulty rating.",
    href: "https://codeforces.com/problemset",
    kind: "Judge",
  },
  {
    title: "AtCoder Beginner Contests",
    description: "Weekly contests with clean statements for practicing fundamentals and implementation speed.",
    href: "https://atcoder.jp/contests/",
    kind: "Contests",
  },
  {
    title: "AtCoder Educational DP Contest",
    description: "Twenty-six dynamic programming tasks ranging from classic transitions to optimizations.",
    href: "https://atcoder.jp/contests/dp",
    kind: "DP",
  },
  {
    title: "USACO Guide",
    description: "Structured roadmap with topic explanations, curated problem lists, and difficulty divisions.",
    href: "https://usaco.guide/",
    kind: "Roadmap",
  },
  {
    title: "ICPC archive on Kattis",
    description: "Online judge hosting past ICPC World Finals and regional contest problem sets.",
    href: "https://open.kattis.com/",
    kind: "ICPC",
  },
  {
    title: "LeetCode",
    description: "Algorithm and data structure problem bank widely used for technical interview preparation.",
    href: "https://leetcode.com/problemset/",
    kind: "Interviews",
  },
];

export const REFERENCES: CuratedResource[] = [
  {
    title: "CP-Algorithms",
    description: "Community-maintained reference with explanations, complexity notes, and C++ implementations.",
    href: "https://cp-algorithms.com/",
    kind: "Reference",
  },
  {
    title: "Competitive Programmer's Handbook",
    description: "Free introductory book by Antti Laaksonen covering standard contest algorithms and data structures.",
    href: "https://cses.fi/book/book.pdf",
    kind: "PDF book",
  },
  {
    title: "USACO Guide",
    description: "Open collection of tutorials and problem lists organized from Bronze to Advanced.",
    href: "https://usaco.guide/",
    kind: "Guide",
  },
  {
    title: "AtCoder Library (ACL)",
    description: "Tested C++ library providing DSU, segment trees, flows, modular integers, and string algorithms.",
    href: "https://github.com/atcoder/ac-library",
    kind: "C++ library",
  },
  {
    title: "cppreference",
    description: "Standard documentation for C++ language features, containers, iterators, and algorithms.",
    href: "https://en.cppreference.com/",
    kind: "Docs",
  },
  {
    title: "ICPC Official Site",
    description: "Official hub for ICPC contest rules, eligibility information, and regional updates.",
    href: "https://icpc.global/",
    kind: "Contest info",
  },
];
