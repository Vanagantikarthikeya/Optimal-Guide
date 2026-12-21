-- Public, reviewable starter catalog. This seed intentionally contains no hidden
-- test input or expected output. Load private suites through the restricted
-- content operation described in docs/content-operations.md.
with topic_seed(slug, name) as (
  values ('arrays','Arrays'),('recursion','Recursion'),('hashing','Hashing'),('graphs','Graphs'),('linked-list','Linked List'),('searching','Searching'),('stacks-queues','Stacks & Queues'),('trees','Trees'),('dynamic-programming','Dynamic Programming'),('greedy','Greedy')
), topics_upsert as (
  insert into public.topics(slug,name) select slug,name from topic_seed on conflict (slug) do update set name=excluded.name returning id,slug
), catalog(slug,title,summary,difficulty,minutes,topic_slug,statement,constraints,example_input,example_output,example_explanation,approach,complexity) as (
  values
  ('two-sum','Two Sum','Find the two numbers that add to a target.','Easy',15,'arrays','Given an integer array nums and a target, return the indices of two different numbers whose sum equals target.','["2 ≤ nums.length ≤ 10000","Exactly one answer exists"]'::jsonb,'[2,7,11,15], 9','[0,1]','nums[0] + nums[1] is 9.','Track seen values and look up target minus the current value.','O(n) time, O(n) space'),
  ('palindrome','Valid Palindrome','Decide whether a cleaned string reads the same backwards.','Easy',20,'recursion','Return true when a string is a palindrome after lowercasing and removing non-alphanumeric characters.','["1 ≤ s.length ≤ 200000"]'::jsonb,'A man, a plan, a canal: Panama','true','The cleaned text reads the same in reverse.','Compare matching characters from the ends, or express that comparison with a recursive base case.','O(n) time, O(1) extra space'),
  ('anagram','Group Anagrams','Collect strings that share the same character inventory.','Medium',25,'hashing','Group strings that are anagrams of one another. Group order does not matter.','["1 ≤ strs.length ≤ 10000"]'::jsonb,'["eat","tea","tan","ate","nat","bat"]','[["eat","tea","ate"],["tan","nat"],["bat"]]','Each group has the same character counts.','Use a canonical frequency signature as a hash-map key.','O(total characters) time'),
  ('islands','Number of Islands','Count connected land regions in a grid.','Medium',30,'graphs','Given a grid of 1s and 0s, return the number of horizontally or vertically connected islands.','["1 ≤ rows, columns ≤ 300"]'::jsonb,'[["1","1","0"],["0","1","0"],["1","0","1"]]','3','There are three disconnected land regions.','Run DFS or BFS from each unvisited land cell.','O(rows × columns) time'),
  ('lru','LRU Cache','Design a constant-time least-recently-used cache.','Hard',45,'linked-list','Design an LRU cache that supports get and put in constant average time.','["1 ≤ capacity ≤ 3000"]'::jsonb,'put(1,1), put(2,2), get(1)','1','Key 1 is the most recently retrieved key.','Combine a hash map with a doubly linked list ordered by recency.','O(1) per operation'),
  ('binary','Binary Search','Find a target index in a sorted array.','Easy',15,'searching','Given a sorted array and target, return its index or -1.','["1 ≤ nums.length ≤ 10000","Values are unique"]'::jsonb,'[-1,0,3,5,9,12], 9','4','Target 9 is at index 4.','Discard the half that cannot contain the target after each midpoint comparison.','O(log n) time'),
  ('first-unique','First Unique Ticket','Locate the first value that appears exactly once.','Easy',20,'hashing','Return the first ticket ID that occurs exactly once, or -1 when all repeat.','["1 ≤ ticketIds.length ≤ 100000"]'::jsonb,'[4,7,4,9,7,3]','9','9 is the earliest ID with frequency one.','Count all IDs, then scan again in original order.','O(n) time, O(n) space'),
  ('digit-trail','Digit Trail Sum','Use recursion to sum the digits of a non-negative number.','Easy',20,'recursion','Return the sum of a non-negative integer’s decimal digits without converting it to a string.','["0 ≤ n ≤ 10^18"]'::jsonb,'4827','21','4 + 8 + 2 + 7 is 21.','Use n < 10 as the base case; otherwise add n % 10 to the recursive result for n / 10.','O(number of digits) time'),
  ('bracket-score','Bracket Score','Validate nested brackets and report the deepest level.','Medium',25,'stacks-queues','Return maximum bracket nesting depth for valid bracket text, or -1 for mismatched closing brackets.','["1 ≤ s.length ≤ 200000"]'::jsonb,'{[()]}','3','The deepest point has three open brackets.','Push opening brackets and verify each closing bracket against the latest opening bracket.','O(n) time, O(n) space'),
  ('window-maximum','Window Maximum','Find the largest value in every fixed-size window.','Medium',35,'stacks-queues','Return the maximum value in every contiguous window of k values.','["1 ≤ nums.length ≤ 100000","1 ≤ k ≤ nums.length"]'::jsonb,'[1,3,-1,-3,5,3,6,7], 3','[3,3,5,5,6,7]','Each output is the maximum in its size-three window.','Maintain candidate indices in decreasing-value order with a deque.','O(n) time, O(k) space'),
  ('tree-side-sum','Tree Side Sum','Add values visible from the left side of a binary tree.','Medium',30,'trees','Return the sum of the first node at each depth during left-to-right level traversal.','["1 ≤ nodes ≤ 100000"]'::jsonb,'[5,3,8,1,4,null,9]','9','The first nodes by depth are 5, 3, and 1.','Use breadth-first traversal and add the first node dequeued at every level.','O(n) time, O(width) space'),
  ('climb-count','Climb Count','Count ways to reach a platform using one, two, or three steps.','Medium',25,'dynamic-programming','Given n, count ways to reach exactly n using steps of one, two, or three, modulo 1,000,000,007.','["0 ≤ n ≤ 1000000"]'::jsonb,'4','7','There are seven ordered ways to reach step four.','Keep the previous three dynamic-programming values and roll them forward.','O(n) time, O(1) space'),
  ('min-coins','Minimum Tokens','Find the fewest tokens needed to reach a target amount.','Medium',35,'dynamic-programming','Return the fewest tokens needed to reach amount, or -1 when impossible.','["1 ≤ token values ≤ 100","0 ≤ amount ≤ 10000"]'::jsonb,'[1,3,4], 6','2','Two tokens of value three reach six.','Build the best count for every intermediate amount.','O(amount × token types) time'),
  ('course-order','Workshop Order','Plan workshops while respecting prerequisite links.','Hard',40,'graphs','Return any valid workshop order from prerequisite pairs, or an empty array if a cycle exists.','["1 ≤ n ≤ 100000"]'::jsonb,'4, [[0,1],[1,2],[0,3]]','[0,1,3,2]','Every prerequisite appears before its dependent workshop.','Use indegrees and repeatedly process workshops with no remaining prerequisite.','O(n + edges) time'),
  ('meeting-fit','Meeting Fit','Select the largest compatible set of meetings.','Medium',25,'greedy','Choose the maximum number of non-overlapping meeting intervals. End time equal to next start is compatible.','["1 ≤ intervals.length ≤ 100000"]'::jsonb,'[[1,3],[2,5],[3,6],[6,7]]','3','[1,3], [3,6], and [6,7] are compatible.','Sort by ending time and keep a meeting when it starts after the last chosen ending time.','O(n log n) time'),
  ('rotated-find','Rotated Search','Search a rotated sorted array in logarithmic time.','Medium',30,'searching','Return target index in a strictly increasing array rotated at an unknown pivot, or -1.','["1 ≤ nums.length ≤ 100000","Values are unique"]'::jsonb,'[6,7,8,1,2,3,4], 2','4','Target 2 appears at index 4.','At each midpoint, identify the sorted half and determine whether target lies inside it.','O(log n) time')
), inserted_problems as (
  insert into public.problems(slug,title,summary,difficulty,estimated_minutes,primary_topic_id,published_at)
  select c.slug,c.title,c.summary,c.difficulty,c.minutes,t.id,now() from catalog c join topics_upsert t on t.slug=c.topic_slug
  on conflict (slug) do update set title=excluded.title,summary=excluded.summary,difficulty=excluded.difficulty,estimated_minutes=excluded.estimated_minutes,primary_topic_id=excluded.primary_topic_id,published_at=now(),retired_at=null
  returning id,slug
), inserted_versions as (
  insert into public.problem_versions(problem_id,version,statement,constraints_json,time_limit_ms,memory_limit_mb,runner_version,published_at)
  select p.id,1,c.statement,c.constraints,2000,256,'og-runner-v1',now() from inserted_problems p join catalog c on c.slug=p.slug
  on conflict (problem_id,version) do update set statement=excluded.statement,constraints_json=excluded.constraints_json,published_at=now()
  returning id,problem_id
)
insert into public.public_examples(problem_version_id,ordinal,input_text,output_text,explanation)
select v.id,1,c.example_input,c.example_output,c.example_explanation from inserted_versions v join inserted_problems p on p.id=v.problem_id join catalog c on c.slug=p.slug
on conflict (problem_version_id,ordinal) do update set input_text=excluded.input_text,output_text=excluded.output_text,explanation=excluded.explanation;

insert into public.problem_topics(problem_id,topic_id)
select p.id,t.id from public.problems p join public.topics t on t.id=p.primary_topic_id
on conflict do nothing;

-- Official editorials and templates are public only after the associated version is published.
insert into public.editorials(problem_version_id,overview,approach,complexity,implementation_notes,published_at)
select pv.id,c.overview,c.approach,c.complexity,'Keep input parsing and output formatting separate from the core algorithm. Test the published example before submitting.',now()
from public.problem_versions pv join public.problems p on p.id=pv.problem_id
join (select * from (values
  ('two-sum','Find the two numbers that add to a target.','Track seen values and look up target minus the current value.','O(n) time, O(n) space'),
  ('palindrome','Check a normalized string from both ends.','Compare matching characters while skipping non-alphanumeric values.','O(n) time, O(1) space'),
  ('anagram','Group words by a canonical signature.','Use a frequency signature as the hash key.','O(total characters) time'),
  ('islands','Count connected land components.','Flood-fill each unvisited land cell.','O(rows × columns) time'),
  ('lru','Keep recency and lookup in sync.','Use a hash map plus doubly linked list.','O(1) per operation'),
  ('binary','Shrink the sorted search range.','Compare at midpoint and discard one half.','O(log n) time'),
  ('first-unique','Find the first frequency-one value.','Count then scan in original order.','O(n) time'),
  ('digit-trail','Sum digits with a base case.','Combine n % 10 with the result for n / 10.','O(digits) time'),
  ('bracket-score','Validate nesting as you scan.','Use a stack of opening bracket types.','O(n) time'),
  ('window-maximum','Keep future maximum candidates.','Use a decreasing deque of indices.','O(n) time'),
  ('tree-side-sum','Visit the tree by level.','Add the first node at each BFS depth.','O(n) time'),
  ('climb-count','Reuse the last three counts.','Apply a rolling dynamic-programming recurrence.','O(n) time'),
  ('min-coins','Build the best result per amount.','Use bottom-up dynamic programming.','O(amount × types) time'),
  ('course-order','Respect every prerequisite edge.','Apply Kahn’s topological sort.','O(vertices + edges) time'),
  ('meeting-fit','Leave room for future meetings.','Take the earliest finishing compatible interval.','O(n log n) time'),
  ('rotated-find','Use sorted-half knowledge.','Choose which binary-search half may hold the target.','O(log n) time')
) as x(slug,overview,approach,complexity)) c on c.slug=p.slug where pv.version=1
on conflict (problem_version_id) do update set overview=excluded.overview,approach=excluded.approach,complexity=excluded.complexity,implementation_notes=excluded.implementation_notes,published_at=excluded.published_at;

insert into public.language_templates(problem_version_id,language,source)
select pv.id,lang.language,lang.source from public.problem_versions pv join public.problems p on p.id=pv.problem_id
cross join (values
 ('Python 3.12','def solve(input_data):\n    # Write your solution here\n    pass\n'),
 ('JavaScript (Node 20)','function solve(inputData) {\n  // Write your solution here\n}\n'),
 ('Java 21','class Solution {\n  public Object solve(Object inputData) {\n    return null;\n  }\n}\n'),
 ('C++ 23','#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n  void solve() {\n  }\n};\n')
) as lang(language,source) where pv.version=1
on conflict (problem_version_id,language) do update set source=excluded.source;

-- Original OG pilot. It is deliberately an unpublished DRAFT: seed data does
-- not constitute a verified judge result. Private fixtures are never included.
with pilot_topic as (
  insert into public.topics(slug,name) values ('hash-maps','Hash Maps') on conflict (slug) do update set name=excluded.name returning id
), pilot_problem as (
  insert into public.problems(slug,title,summary,difficulty,estimated_minutes,primary_topic_id,published_at)
  select 'earliest-nearby-repeat','Earliest Nearby Repeat','Return the earliest index whose equal value occurred within a permitted distance.','Easy',20,id,null from pilot_topic
  on conflict (slug) do update set title=excluded.title,summary=excluded.summary,difficulty=excluded.difficulty,estimated_minutes=excluded.estimated_minutes,published_at=null,retired_at=null
  returning id
), pilot_version as (
  insert into public.problem_versions(problem_id,version,statement,constraints_json,time_limit_ms,memory_limit_mb,runner_version,published_at)
  select id,1,'Given an integer array values and a nonnegative integer k, return the smallest zero-based index i for which an equal value appeared at an earlier index j and i - j <= k. Return -1 if none exists.\n\nInput: first line n k; second line contains n integers, or is empty when n = 0.\nOutput: print the earliest qualifying index or -1.','["0 <= n <= 200000","0 <= k <= 200000","-1000000000 <= values[i] <= 1000000000"]'::jsonb,2000,256,'og-runner-v1',null from pilot_problem
  on conflict (problem_id,version) do update set statement=excluded.statement,constraints_json=excluded.constraints_json,published_at=null
  returning id
)
insert into public.public_examples(problem_version_id,ordinal,input_text,output_text,explanation)
select v.id,e.ordinal,e.input_text,e.output_text,e.explanation from pilot_version v cross join (values
  (1,'4 2\n4 7 4 4\n','2\n','Index 2 repeats 4 within distance 2.'),
  (2,'4 1\n4 7 4 4\n','3\n','Index 3 is the first nearby repeat when k is 1.'),
  (3,'3 1\n2 3 2\n','-1\n','The equal values are farther apart than k.')
) as e(ordinal,input_text,output_text,explanation) on conflict (problem_version_id,ordinal) do update set input_text=excluded.input_text,output_text=excluded.output_text,explanation=excluded.explanation;

insert into public.language_templates(problem_version_id,language,source)
select pv.id,template.language,template.source from public.problem_versions pv join public.problems p on p.id=pv.problem_id cross join (values
  ('Python 3.12',E'import sys\n\ndef earliest_nearby_repeat(values, k):\n    # TODO: implement solution\n    return -1\n\ndef main():\n    data = list(map(int, sys.stdin.buffer.read().split()))\n    n, k = data[:2]\n    print(earliest_nearby_repeat(data[2:2+n], k))\n\nif __name__ == "__main__":\n    main()\n'),
  ('JavaScript (Node 20)',$js$const fs = require('node:fs');
function earliestNearbyRepeat(values, k) {
  // TODO: implement solution
  return -1;
}
const data = fs.readFileSync(0, 'utf8').trim().split(/\s+/).map(Number);
const [n, k] = data;
console.log(earliestNearbyRepeat(data.slice(2, 2 + n), k));
$js$),
  ('Java 21',E'import java.util.*;\npublic class Main {\n  static int earliestNearbyRepeat(int[] values, int k) {\n    // TODO: implement solution\n    return -1;\n  }\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    int n = sc.nextInt(), k = sc.nextInt();\n    int[] values = new int[n];\n    for (int i = 0; i < n; i++) values[i] = sc.nextInt();\n    System.out.println(earliestNearbyRepeat(values, k));\n  }\n}\n'),
  ('C++ 23',E'#include <iostream>\n#include <vector>\n#include <unordered_map>\nint earliestNearbyRepeat(const std::vector<int>& values, int k) {\n  // TODO: implement solution\n  return -1;\n}\nint main() {\n  std::ios::sync_with_stdio(false);\n  std::cin.tie(nullptr);\n  int n, k; std::cin >> n >> k;\n  std::vector<int> values(n);\n  for (auto &v : values) std::cin >> v;\n  std::cout << earliestNearbyRepeat(values, k) << "\\n";\n}\n')
) as template(language,source) where p.slug='earliest-nearby-repeat' and pv.version=1
on conflict (problem_version_id,language) do update set source=excluded.source;

insert into public.content_provenance(problem_id,source_id,source_version,license,attribution,is_original,review_status)
select p.id,'og-original:earliest-nearby-repeat','1','Original OG content','Original OG exercise authored for this content pack; standard algorithm technique',true,'DRAFT' from public.problems p where p.slug='earliest-nearby-repeat'
on conflict (source_id) do update set review_status='DRAFT',updated_at=now();

insert into public.problem_language_availability(problem_version_id,language,supported,adapter_kind,review_status,source_path)
select pv.id,template.language,true,'stdin_stdout','DRAFT',template.source_path from public.problem_versions pv join public.problems p on p.id=pv.problem_id cross join (values
  ('Python 3.12','starter/solution.py'),('JavaScript (Node 20)','starter/solution.js'),('Java 21','starter/Main.java'),('C++ 23','starter/solution.cpp')
) as template(language,source_path) where p.slug='earliest-nearby-repeat' and pv.version=1
on conflict (problem_version_id,language) do update set supported=true,adapter_kind='stdin_stdout',review_status='DRAFT',source_path=excluded.source_path;

insert into public.coaching_hints(problem_version_id,stage,audience,hint)
select pv.id,h.stage,'all',h.hint from public.problem_versions pv join public.problems p on p.id=pv.problem_id cross join (values
  ('concept','An index qualifies only if an equal number occurred close enough before it. Ask which earlier match is closest.'),
  ('approach','Process values from left to right and store the most recent index for each number you have seen.'),
  ('pseudocode','For each index: if its value has a stored index, compare the gap and return the current index when it is at most k; otherwise update the stored index.'),
  ('explanation','The latest occurrence produces the smallest gap. If it is too far away, every older occurrence is too far away too.')
) as h(stage,hint) where p.slug='earliest-nearby-repeat' and pv.version=1
on conflict (problem_version_id,stage,audience) do update set hint=excluded.hint;

insert into public.editorials(problem_version_id,overview,approach,complexity,implementation_notes,published_at)
select pv.id,'Identify the first repeated value that occurs within distance k.','Maintain the most recent index of every value. Check the gap before replacing that index.','O(n) expected time and O(n) space.','Do not publish this editorial until isolated-worker validation is complete.',null from public.problem_versions pv join public.problems p on p.id=pv.problem_id where p.slug='earliest-nearby-repeat' and pv.version=1
on conflict (problem_version_id) do update set overview=excluded.overview,approach=excluded.approach,complexity=excluded.complexity,implementation_notes=excluded.implementation_notes,published_at=null;
