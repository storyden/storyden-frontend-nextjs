import { threadList } from "@/api/openapi-server/threads";

interface HomeProps {
  searchParams: { page?: string };
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  return `${diffDays} days ago`;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const currentPage = parseInt(params.page || "1");

  let posts: any[] = [];
  let error = "";

  try {
    const response = await threadList({ page: currentPage.toString() });
    posts = response.data.threads || [];
  } catch (err) {
    error = "Failed to load posts";
    console.error(err);
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div>
      {posts.length === 0 ? (
        <div>
          No posts yet. <a href="/submit">Submit the first one!</a>
        </div>
      ) : (
        <>
          {posts.map((post, index) => (
            <div key={post.id} className="post-item">
              <div className="post-title">
                {index + 1 + (currentPage - 1) * 30}.{" "}
                <a href={`/thread/${post.slug}`}>{post.title}</a>
              </div>
              <div className="post-meta">
                by {post.author?.handle || "anonymous"}{" "}
                <time dateTime={post.createdAt}>
                  {formatDate(post.createdAt)}
                </time>
                {post.category && <span> in {post.category.name}</span>} |
                <a href={`/thread/${post.slug}`}>
                  {" "}
                  {post.replies?.replies?.length || 0} comments
                </a>
              </div>
            </div>
          ))}

          <div className="pagination">
            {currentPage > 1 && (
              <a href={`?page=${currentPage - 1}`}>Previous</a>
            )}
            {posts.length === 30 && (
              <a href={`?page=${currentPage + 1}`}>Next</a>
            )}
          </div>
        </>
      )}
    </div>
  );
}
