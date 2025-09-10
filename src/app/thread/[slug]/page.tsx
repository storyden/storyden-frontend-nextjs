import { notFound, redirect } from "next/navigation";
import { threadGet } from "@/api/openapi-server/threads";
import { replyCreate } from "@/api/openapi-server/replies";
import { accountGet } from "@/api/openapi-server/accounts";

async function createReply(slug: string, formData: FormData) {
  "use server";

  const body = formData.get("body") as string;

  if (!body.trim()) {
    redirect(`/thread/${slug}?error=empty-reply`);
  }

  try {
    await replyCreate(slug, { body });
  } catch (err) {
    redirect(`/thread/${slug}?error=reply-failed`);
  }

  redirect(`/thread/${slug}`);
}

async function getUser() {
  try {
    const response = await accountGet();
    return response;
  } catch (err) {
    return null;
  }
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString() + " " + date.toLocaleTimeString();
}

interface ThreadPageProps {
  params: { slug: string };
  searchParams: { error?: string };
}

export default async function ThreadPage({
  params,
  searchParams,
}: ThreadPageProps) {
  const { slug } = await params;
  const search = await searchParams;

  const [user, threadResponse] = await Promise.all([
    getUser(),
    threadGet(slug).catch(() => null),
  ]);

  if (!threadResponse) {
    notFound();
  }

  const thread = threadResponse.data;

  const getErrorMessage = () => {
    switch (search.error) {
      case "empty-reply":
        return "Reply cannot be empty.";
      case "reply-failed":
        return "Failed to post reply. You may need to login first.";
      default:
        return null;
    }
  };

  const errorMessage = getErrorMessage();

  // Bind the slug to the createReply action
  const createReplyWithSlug = createReply.bind(null, slug);

  return (
    <div>
      {/* Thread header */}
      <div className="post-item">
        <div
          className="post-title"
          style={{ fontSize: "12pt", marginBottom: "8px" }}
        >
          <strong>{thread.title}</strong>
        </div>
        <div className="post-meta">
          by {thread.author?.handle || "anonymous"} on{" "}
          <time dateTime={thread.createdAt}>
            {formatDate(thread.createdAt)}
          </time>
          {thread.category && <span> in {thread.category.name}</span>}
        </div>
      </div>

      {/* Thread body */}
      {thread.body && (
        <div
          style={{
            margin: "15px 0",
            padding: "10px",
            background: "#fff",
            border: "1px solid #ccc",
            fontSize: "10pt",
            lineHeight: "1.4",
          }}
          dangerouslySetInnerHTML={{ __html: thread.body }}
        />
      )}

      {/* Replies section */}
      <div style={{ marginTop: "20px" }}>
        <h3 style={{ fontSize: "10pt", marginBottom: "10px" }}>
          {thread.replies?.replies?.length || 0} comments
        </h3>

        {thread.replies?.replies && thread.replies.replies.length > 0 ? (
          <div>
            {thread.replies.replies.map((reply: any, index: number) => (
              <div
                key={reply.id || index}
                style={{
                  marginBottom: "15px",
                  paddingLeft: "20px",
                  borderLeft: "2px solid #ff6600",
                }}
              >
                <div className="post-meta" style={{ marginBottom: "5px" }}>
                  {reply.author?.handle || "anonymous"} -{" "}
                  <time dateTime={reply.createdAt}>
                    {formatDate(reply.createdAt)}
                  </time>
                </div>
                <div
                  style={{
                    fontSize: "10pt",
                    lineHeight: "1.4",
                  }}
                  dangerouslySetInnerHTML={{
                    __html: reply.body || reply.content,
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <p style={{ fontSize: "10pt", color: "#828282" }}>No comments yet.</p>
        )}
      </div>

      {/* Reply form - only show if user is logged in */}
      {user && (
        <div
          style={{
            marginTop: "20px",
            borderTop: "1px solid #ccc",
            paddingTop: "15px",
          }}
        >
          <form className="form" action={createReplyWithSlug}>
            <h3 style={{ fontSize: "10pt", marginBottom: "8px" }}>
              Add a reply
            </h3>

            {errorMessage && <div className="error">{errorMessage}</div>}

            <div className="form-row">
              <textarea
                name="body"
                id="body"
                placeholder="Write your reply..."
                style={{
                  width: "100%",
                  height: "80px",
                  fontFamily: "monospace",
                  fontSize: "10pt",
                  padding: "5px",
                  border: "1px solid #ccc",
                }}
                required
              />
            </div>

            <div className="form-row">
              <button type="submit" className="btn">
                Post Reply
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Back link */}
      <div
        style={{
          marginTop: "20px",
          borderTop: "1px solid #ccc",
          paddingTop: "10px",
        }}
      >
        <a href="/" style={{ fontSize: "10pt", color: "#828282" }}>
          ← back to home
        </a>
      </div>
    </div>
  );
}
