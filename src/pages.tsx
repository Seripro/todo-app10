import { useEffect, useState } from "hono/jsx";
import { render } from "hono/jsx/dom";

type Todo = {
  id: number;
  title: string;
  completed: boolean;
  createdAt: Date;
};

const Pages = () => {
  const [title, setTitle] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/todos");
      const newTodos = (await res.json()) as Todo[];
      setTodos(newTodos);
    };
    fetchData();
  }, []);

  const handleClick = async () => {
    const res = await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title }),
    });
    const todo = (await res.json()) as Todo;
    const newTodos = [...todos, todo];
    setTodos(newTodos);
  };

  return (
    <>
      <h1>Todoアプリ</h1>
      <input
        value={title}
        onChange={(e) => {
          const target = e.target;
          if (target && "value" in target && typeof target.value === "string") {
            setTitle(target.value);
          }
        }}
      />
      <button onClick={handleClick}>追加</button>
      {todos.map((todo) => {
        return (
          <div key={todo.id}>
            <input type="checkbox" />
            <p>{todo.title}</p>
          </div>
        );
      })}
    </>
  );
};

const root = document.getElementById("root");
if (root) {
  render(<Pages />, root);
}
