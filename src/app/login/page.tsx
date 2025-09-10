import { cookies } from "next/headers";
import { redirect } from "next/navigation";

async function login(formData: FormData) {
  "use server";

  const identifier = formData.get("identifier") as string;
  const token = formData.get("token") as string;

  const response = await fetch(
    `http://localhost:8000/api/auth/password/signin`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ identifier, token }),
    },
  );

  if (!response.ok) {
    redirect("/login?error=invalid");
  }

  // Forward Set-Cookie headers to the browser
  const cookieStore = await cookies();
  const setCookieHeaders = response.headers.getSetCookie();

  for (const cookieHeader of setCookieHeaders) {
    const [nameValue] = cookieHeader.split(";");
    const [name, value] = nameValue.split("=");

    cookieStore.set(name.trim(), value?.trim() || "", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
    });
  }

  redirect("/");
}

interface LoginProps {
  searchParams: { error?: string };
}

export default async function Login({ searchParams }: LoginProps) {
  const params = await searchParams;
  return (
    <div>
      <h2>Login</h2>

      <form className="form" action={login}>
        {params.error && <div className="error">Invalid credentials</div>}

        <div className="form-row">
          <label htmlFor="identifier">Username:</label>
          <input type="text" name="identifier" id="identifier" required />
        </div>

        <div className="form-row">
          <label htmlFor="token">Password:</label>
          <input type="password" name="token" id="token" required />
        </div>

        <div className="form-row">
          <label></label>
          <button type="submit" className="btn">
            Login
          </button>
        </div>
      </form>

      <p>
        Don't have an account? <a href="/register">Register here</a>
      </p>
    </div>
  );
}
