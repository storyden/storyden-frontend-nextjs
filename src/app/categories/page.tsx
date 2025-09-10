import { redirect } from "next/navigation";
import { categoryList, categoryCreate } from "@/api/openapi-server/categories";
import { accountGet } from "@/api/openapi-server/accounts";

async function createCategory(formData: FormData) {
  "use server";

  const name = formData.get("name") as string;

  try {
    await categoryCreate({
      name,
      description: `Category: ${name}`,
      admin: false,
      colour: "#828282",
    });
  } catch (err) {
    redirect("/categories?error=failed");
  }

  redirect("/categories");
}

async function getUser() {
  try {
    const response = await accountGet();
    return response;
  } catch (err) {
    return null;
  }
}

interface CategoriesProps {
  searchParams: { error?: string };
}

export default async function Categories({ searchParams }: CategoriesProps) {
  const params = await searchParams;
  const [user, categoriesResponse] = await Promise.all([
    getUser(),
    categoryList(),
  ]);

  const categories = categoriesResponse.data.categories || [];

  // Check if user has ADMINISTRATOR permission
  const canManageCategories = user?.data.roles?.some((role: any) =>
    role.permissions?.includes("ADMINISTRATOR"),
  );

  return (
    <div>
      <h2>Categories</h2>

      {params.error && (
        <div className="error">
          Failed to create category. You may need admin permissions.
        </div>
      )}

      {/* Create new category form - only show if user has permission */}
      {canManageCategories && (
        <form className="form" action={createCategory}>
          <h3>Create New Category</h3>
          <div className="form-row">
            <label htmlFor="name">Name:</label>
            <input
              type="text"
              name="name"
              id="name"
              placeholder="Category name"
              required
            />
            <button type="submit" className="btn">
              Create
            </button>
          </div>
        </form>
      )}

      {/* Categories list */}
      <div>
        <h3>All Categories ({categories.length})</h3>
        {categories.length === 0 ? (
          <p>
            No categories yet.{" "}
            {canManageCategories ? "Create the first one above!" : ""}
          </p>
        ) : (
          <div>
            {categories.map((category: any) => (
              <div key={category.id} className="post-item">
                <div className="post-title">
                  <strong>{category.name}</strong>
                  {category.description && (
                    <span
                      style={{
                        fontWeight: "normal",
                        marginLeft: "10px",
                        color: "#828282",
                      }}
                    >
                      - {category.description}
                    </span>
                  )}
                </div>
                <div className="post-meta">
                  slug: {category.slug} | created:{" "}
                  <time dateTime={category.createdAt}>
                    {new Date(category.createdAt).toLocaleDateString()}
                  </time>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
