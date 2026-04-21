const APP_NAME = "CodeReviewAssistant";

const LANGUAGES = ["Python", "React", "DotNet", "OraclePLSQL", "Golang"];
const LANG_META = {
  Python: { label: "Python", icon: "🐍", ext: ["py"], color: "#3b82f6" },
  React: { label: "React / JSX", icon: "⚛️", ext: ["jsx", "tsx", "js"], color: "#06b6d4" },
  DotNet: { label: ".NET / C#", icon: "🔷", ext: ["cs", "csx"], color: "#8b5cf6" },
  OraclePLSQL: { label: "Oracle PL/SQL", icon: "🗄️", ext: ["sql", "pls", "pkb"], color: "#f59e0b" },
  Golang: { label: "Go", icon: "🐹", ext: ["go"], color: "#10b981" },
};

const CHECKLIST = {
  Python: [
    { id: "p1", label: "PEP 8 style compliance" },
    { id: "p2", label: "Type hints on all public functions" },
    { id: "p3", label: "Docstrings on classes & functions" },
    { id: "p4", label: "No bare except clauses" },
    { id: "p5", label: "List/dict comprehensions over loops" },
    { id: "p6", label: "f-strings over % or .format()" },
    { id: "p7", label: "No mutable default arguments" },
    { id: "p8", label: "Context managers for file I/O" },
    { id: "p9", label: "Proper exception hierarchy" },
    { id: "p10", label: "No global variables" },
    { id: "p11", label: "Unit-testable structure" },
    { id: "p12", label: "SQL injection prevention" },
  ],
  React: [
    { id: "r1", label: "Pure functional components" },
    { id: "r2", label: "Rules of Hooks followed" },
    { id: "r3", label: "useEffect dependency arrays complete" },
    { id: "r4", label: "Unique keys on list elements" },
    { id: "r5", label: "No unnecessary prop drilling" },
    { id: "r6", label: "Memoisation (useMemo/useCallback)" },
    { id: "r7", label: "TypeScript / PropTypes defined" },
    { id: "r8", label: "Accessibility (ARIA) attributes" },
    { id: "r9", label: "No inline styles in JSX" },
    { id: "r10", label: "Error boundaries present" },
    { id: "r11", label: "Lazy loading for heavy components" },
    { id: "r12", label: "XSS prevention (no dangerouslySetInnerHTML)" },
  ],
  DotNet: [
    { id: "d1", label: "SOLID principles applied" },
    { id: "d2", label: "Async/await correctly used" },
    { id: "d3", label: "IDisposable properly implemented" },
    { id: "d4", label: "Null checks with null-coalescing operators" },
    { id: "d5", label: "Repository pattern used" },
    { id: "d6", label: "Dependency injection wired" },
    { id: "d7", label: "XML documentation comments" },
    { id: "d8", label: "Structured logging via ILogger" },
    { id: "d9", label: "No magic strings or numbers" },
    { id: "d10", label: "Cancellation tokens on async methods" },
    { id: "d11", label: "Configuration via IOptions<T>" },
    { id: "d12", label: "SQL parameterised queries" },
  ],
  OraclePLSQL: [
    { id: "o1", label: "Bind variables used everywhere" },
    { id: "o2", label: "BULK COLLECT for set-based ops" },
    { id: "o3", label: "Exception handlers on all blocks" },
    { id: "o4", label: "AUTONOMOUS_TRANSACTION justified" },
    { id: "o5", label: "Cursors explicitly closed" },
    { id: "o6", label: "Dynamic SQL sanitised" },
    { id: "o7", label: "No SELECT * in production code" },
    { id: "o8", label: "Indexes on join & filter columns" },
    { id: "o9", label: "FORALL over row-by-row DML" },
    { id: "o10", label: "DBMS_OUTPUT replaced with logging table" },
    { id: "o11", label: "Sequences used for PKs" },
    { id: "o12", label: "NLS-safe date handling" },
  ],
  Golang: [
    { id: "g1", label: "Error values checked and handled" },
    { id: "g2", label: "Context propagation through calls" },
    { id: "g3", label: "Goroutines properly synchronized" },
    { id: "g4", label: "No goroutine leaks" },
    { id: "g5", label: "Interfaces kept small" },
    { id: "g6", label: "Deferred cleanup (defer close)" },
    { id: "g7", label: "Exported identifiers documented" },
    { id: "g8", label: "No global mutable state" },
    { id: "g9", label: "Proper use of channels vs mutex" },
    { id: "g10", label: "go vet / staticcheck passing" },
    { id: "g11", label: "Table-driven tests present" },
    { id: "g12", label: "HTTP handlers use context" },
  ],
};

const SAMPLE_CODE = {
  Python: `def get_user_data(db, user_id):
    result = []
    for id in user_id:
        query = "SELECT * FROM users WHERE id = %s" % id
        data = db.execute(query)
        result.append(data)
    return result

def process(items):
    out = []
    for item in items:
        if item > 0:
            out.append(item * 2)
    return out`,
  React: `function UserList(props) {
  const [users, setUsers] = React.useState([])
  React.useEffect(() => {
    fetch('/api/users').then(r => r.json()).then(setUsers)
  })
  return (
    <div>
      {users.map(u => (
        <div style={{color:'red'}}>{u.name}</div>
      ))}
    </div>
  )
}`,
  DotNet: `public class UserService {
  private SqlConnection conn = 
    new SqlConnection(connectionString);

  public User GetUser(int id) {
    var cmd = new SqlCommand(
      "SELECT * FROM users WHERE id=" + id, conn);
    conn.Open();
    return ReadUser(cmd.ExecuteReader());
  }

  public async Task SaveUser(User u) {
    // TODO: add null check
    await db.SaveAsync(u);
  }
}`,
  OraclePLSQL: `CREATE OR REPLACE PROCEDURE update_salaries IS
BEGIN
  FOR r IN (SELECT * FROM employees) LOOP
    UPDATE employees 
    SET salary = salary * 1.1
    WHERE employee_id = r.employee_id;
    COMMIT;
  END LOOP;
EXCEPTION
  WHEN OTHERS THEN
    DBMS_OUTPUT.PUT_LINE('Error: ' || SQLERRM);
END;`,
  Golang: `package main

import (
  "database/sql"
  "fmt"
)

var db *sql.DB

func GetUser(id int) (*User, error) {
  query := fmt.Sprintf("SELECT * FROM users WHERE id=%d", id)
  row := db.QueryRow(query)
  var u User
  row.Scan(&u.ID, &u.Name, &u.Email)
  return &u, nil
}

func ProcessItems(items []int) []int {
  result := []int{}
  for _, v := range items {
    result = append(result, v*2)
  }
  return result
}`,
};

export { APP_NAME, LANGUAGES, LANG_META, CHECKLIST, SAMPLE_CODE };