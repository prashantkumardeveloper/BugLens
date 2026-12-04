import type { SupportedLanguage } from '@/types/analysis';

export interface SampleErrorPreset {
  id: string;
  title: string;
  language: SupportedLanguage;
  badge: string;
  errorLog: string;
  sourceCode?: string;
}

export const SAMPLE_ERROR_PRESETS: SampleErrorPreset[] = [
  {
    id: 'typeerror',
    title: 'React Cannot Read Properties of Undefined',
    language: 'react',
    badge: 'TypeError',
    errorLog: `TypeError: Cannot read properties of undefined (reading 'map')
    at ProjectList (src/components/ProjectList.tsx:24:18)
    at renderWithHooks (node_modules/react-dom/cjs/react-dom.development.js:15486:18)
    at mountIndeterminateComponent (node_modules/react-dom/cjs/react-dom.development.js:20098:13)`,
    sourceCode: `export function ProjectList({ projects }: { projects?: { id: string; name: string }[] }) {
  return (
    <ul>
      {projects.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}`,
  },
  {
    id: 'nextjs-module',
    title: 'Next.js Module Not Found',
    language: 'nextjs',
    badge: 'Module Not Found',
    errorLog: `Module not found: Can't resolve '@/lib/analytics-client'
  3 | import { MetricCard } from '@/components/MetricCard';
> 4 | import { trackEvent } from '@/lib/analytics-client';
    | ^
  5 |
Import trace for requested module:
./src/app/dashboard/page.tsx`,
  },
  {
    id: 'python-import',
    title: 'Python FastAPI Import / NoneType Error',
    language: 'python',
    badge: 'Python Traceback',
    errorLog: `Traceback (most recent call last):
  File "src/api/orders.py", line 47, in get_order_total
    return order.subtotal + order.tax
AttributeError: 'NoneType' object has no attribute 'subtotal'`,
    sourceCode: `def get_order_total(order_id: str, repo):
    order = repo.find_by_id(order_id)
    return order.subtotal + order.tax`,
  },
  {
    id: 'java-npe',
    title: 'Java NullPointerException',
    language: 'java',
    badge: 'NullPointerException',
    errorLog: `Exception in thread "main" java.lang.NullPointerException: Cannot invoke "com.buglens.User.getEmail()" because "user" is null
	at com.buglens.NotificationService.sendWelcome(NotificationService.java:32)
	at com.buglens.App.main(App.java:14)`,
  },
  {
    id: 'db-conn',
    title: 'PostgreSQL Connection Refused',
    language: 'nodejs',
    badge: 'Database Error',
    errorLog: `Error: connect ECONNREFUSED 127.0.0.1:5432
    at TCPConnectWrap.afterConnect [as oncomplete] (node:net:1595:16)
    at DatabasePool.connect (src/db/pool.ts:19:11)
PrismaClientInitializationError: Can't reach database server at \`localhost:5432\``,
  },
];

export const SAMPLE_DEBUG_CODE: Record<
  Exclude<SupportedLanguage, 'auto'>,
  { code: string; errorContext: string }
> = {
  typescript: {
    code: `export async function loadUserProfile(userId: string) {
  var endpoint = '/api/users/' + userId;
  const res = await fetch(endpoint);
  const data = JSON.parse(await res.text());
  if (data.role == 'admin') {
    return data.profile.displayName;
  }
  return 'Standard User';
}`,
    errorContext: "TypeError: Cannot read properties of undefined (reading 'displayName')",
  },
  javascript: {
    code: `async function fetchOrders(customerId) {
  var url = '/api/orders?customer=' + customerId;
  const res = await fetch(url);
  const body = JSON.parse(await res.text());
  if (body.status == 'ok') {
    return body.orders.map(o => o.total);
  }
  return [];
}`,
    errorContext: 'Unexpected token < in JSON at position 0 when API returns 500 HTML',
  },
  react: {
    code: `export function TagList({ tags }) {
  return (
    <div className="flex gap-2">
      {tags.map((tag) => (
        <span>{tag.label}</span>
      ))}
    </div>
  );
}`,
    errorContext: 'Warning: Each child in a list should have a unique "key" prop.',
  },
  nextjs: {
    code: `export default async function DashboardWidget() {
  const res = await fetch('https://api.example.com/metrics');
  const metrics = await res.json();
  return <div>{metrics.activeUsers}</div>;
}`,
    errorContext: 'API Errors: Upstream returned 503 Service Unavailable without response.ok check',
  },
  nodejs: {
    code: `const fs = require('fs');

function readConfig(path) {
  var raw = fs.readFileSync(path, 'utf8');
  return JSON.parse(raw);
}`,
    errorContext: 'SyntaxError: Unexpected end of JSON input when config file is empty',
  },
  python: {
    code: `def add_item(item, bucket=[]):
    try:
        bucket.append(item.strip())
    except:
        pass
    return bucket`,
    errorContext: 'Shared list across calls and silent bare except swallowing errors',
  },
  java: {
    code: `public class AuthHelper {
    public boolean isAdmin(String role) {
        if (role == "ADMIN") {
            return true;
        }
        return false;
    }
}`,
    errorContext: 'String comparison using == fails for runtime String instances',
  },
  cpp: {
    code: `#include <iostream>
#include <vector>

int getFirst(const std::vector<int>& nums) {
    return nums[0];
}`,
    errorContext: 'Undefined behavior / crash when vector nums is empty',
  },
};
