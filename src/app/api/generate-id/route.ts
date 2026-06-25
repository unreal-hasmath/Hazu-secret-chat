import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    // AWS Lambda-vukku request anupputhu (Ithu server side-la nadakkum, CORS prachana varaathu!)
    const response = await fetch("https://75ufb7xuti.execute-api.ap-south-1.amazonaws.com/generate-id", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch from AWS" }, { status: 500 });
  }
}