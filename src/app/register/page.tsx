import { cookies } from "next/headers";
import { redirect } from "next/navigation";

async function register(formData: FormData) {
  "use server";

  const identifier = formData.get("identifier") as string;
  const token = formData.get("token") as string;

  let response;
  try {
    response = await fetch(`http://localhost:8000/api/auth/password/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ identifier, token }),
    });
  } catch (err) {
    redirect("/register?error=failed");
  }

  if (!response.ok) {
    redirect("/register?error=failed");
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

interface RegisterProps {
  searchParams: { error?: string };
}

export default async function Register({ searchParams }: RegisterProps) {
  const params = await searchParams;
  return (
    <div>
      <h2>Register</h2>

      <form className="form" action={register}>
        {params.error && (
          <div className="error">
            Registration failed. Username might be taken.
          </div>
        )}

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
            Register
          </button>
        </div>
      </form>

      <p>
        Already have an account? <a href="/login">Login here</a>
      </p>
    </div>
  );
}
