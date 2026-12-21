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
  const [error, setError] = useState("");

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

  const handleToggle = async (id: number, completed: boolean) => {
    setError("");
    try {
      const res = await fetch(`/api/todos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !completed }),
      });
      if (!res.ok) {
        throw new Error("Todoの更新に失敗しました");
      }
      const updatedTodo = (await res.json()) as Todo;
      setTodos((currentTodos) =>
        currentTodos.map((todo) => (todo.id === id ? updatedTodo : todo)),
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Todoの更新に失敗しました",
      );
    }
  };

  const handleDelete = async (id: number) => {
    setError("");
    try {
      const res = await fetch(`/api/todos/${id}`, { method: "DELETE" });
      if (!res.ok) {
        throw new Error("Todoの削除に失敗しました");
      }
      setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id));
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Todoの削除に失敗しました",
      );
    }
  };

  return (
    <>
      <h1>Todoアプリ</h1>
      {error && <p role="alert">{error}</p>}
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
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => handleToggle(todo.id, todo.completed)}
            />
            <p>{todo.title}</p>
            <button onClick={() => handleDelete(todo.id)}>削除</button>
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
