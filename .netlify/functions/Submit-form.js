
export default async (req) => {

  // Allow POST requests only
  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  try {

    // Read form data
    const body = await req.json();

    const name = body.name;
    const email = body.email;
    const message = body.message ?? "";

    // Validate fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !email.trim() ||
      name.length > 100 ||
      email.length > 254 ||
      message.length > 5000
    ) {
      return Response.json(
        { error: "Please enter valid form details." },
        { status: 400 }
      );
    }

    // Get Supabase credentials
    const SUPABASE_URL = process.env.SUPABASE_URL;
    const SUPABASE_KEY =
      process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!SUPABASE_URL || !SUPABASE_KEY) {

      console.error("Supabase environment variables missing");

      return Response.json(
        { error: "Server configuration error." },
        { status: 500 }
      );

    }

    // Save data to Supabase
    const dbResponse = await fetch(
      `${SUPABASE_URL}/rest/v1/form_submissions`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_KEY,
          "Authorization": `Bearer ${SUPABASE_KEY}`,
          "Prefer": "return=minimal"
        },

        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim()
        })
      }
    );

    if (!dbResponse.ok) {

      const dbError = await dbResponse.text();

      console.error("Supabase error:", dbError);

      return Response.json(
        { error: "Could not save your submission." },
        { status: 500 }
      );

    }

    // Success response
    return Response.json({
      success: true,
      message: "Form submitted successfully!"
    });

  } catch(error) {

    console.error("Function error:", error);

    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );

  }

};
