import { redirect } from "next/navigation";
import { threadCreate } from "@/api/openapi-server/threads";
import { categoryList } from "@/api/openapi-server/categories";

async function createThread(formData: FormData) {
  "use server";

  const title = formData.get("title") as string;
  const body = formData.get("body") as string;
  const category = formData.get("category") as string;

  if (!category) {
    redirect("/submit?error=no-category");
  }

  let response;
  try {
    response = await threadCreate({
      title,
      body,
      category,
      visibility: "published",
    });
  } catch (err) {
    console.error("Thread creation failed:", err);
    redirect("/submit?error=failed");
  }

  // Redirect to the new thread on success
  if (response.data?.slug) {
    redirect(`/thread/${response.data.slug}`);
  } else {
    redirect("/");
  }
}

interface SubmitProps {
  searchParams: { error?: string };
}

export default async function Submit({ searchParams }: SubmitProps) {
  const params = await searchParams;
  let categories: any[] = [];

  try {
    const response = await categoryList();
    categories = response.data.categories || [];
  } catch (err) {
    console.error("Failed to load categories:", err);
  }

  const getErrorMessage = () => {
    switch (params.error) {
      case "no-category":
        return "Please select a category or create one first.";
      case "failed":
        return "Failed to create post. You may need to login first.";
      default:
        return null;
    }
  };

  const errorMessage = getErrorMessage();

  return (
    <div>
      <h2>Submit a new post</h2>

      <form className="form" action={createThread}>
        {errorMessage && <div className="error">{errorMessage}</div>}

        <div className="form-row">
          <label htmlFor="title">Title:</label>
          <input
            type="text"
            name="title"
            id="title"
            style={{ width: "400px" }}
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="category">Category:</label>
          {categories.length > 0 ? (
            <select
              name="category"
              id="category"
              style={{ padding: "3px", fontSize: "10pt" }}
              required
              defaultValue={categories[0]?.id}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          ) : (
            <span style={{ fontSize: "10pt", color: "#828282" }}>
              No categories available.{" "}
              <a href="/categories">Create one first</a>.
            </span>
          )}
        </div>

        <div className="form-row">
          <label htmlFor="body">Text:</label>
          <textarea
            name="body"
            id="body"
            placeholder="Optional text content..."
          />
        </div>

        <div className="form-row">
          <label></label>
          <button type="submit" className="btn">
            Submit
          </button>
        </div>
      </form>
    </div>
  );
}
