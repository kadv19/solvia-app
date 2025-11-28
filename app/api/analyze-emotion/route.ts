import { NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";

export async function POST(req: Request) {
    try {
        const { image } = await req.json();

        if (!image) {
            return NextResponse.json(
                { error: "No image data provided" },
                { status: 400 }
            );
        }

        // Path to python script
        const scriptPath = path.join(process.cwd(), "server", "emotion_analyze.py");

        // Path to python executable (use venv if available, else system python)
        // In production, this might need to be configured via env var
        const pythonPath = path.join(process.cwd(), "venv", "bin", "python3");

        return new Promise((resolve) => {
            const pythonProcess = spawn(pythonPath, [scriptPath]);

            let dataString = "";
            let errorString = "";

            // Write image data to stdin
            pythonProcess.stdin.write(image);
            pythonProcess.stdin.end();

            pythonProcess.stdout.on("data", (data) => {
                dataString += data.toString();
            });

            pythonProcess.stderr.on("data", (data) => {
                errorString += data.toString();
            });

            pythonProcess.on("close", (code) => {
                if (code !== 0) {
                    console.error("Python script error:", errorString);
                    resolve(
                        NextResponse.json(
                            { error: "Analysis failed", details: errorString },
                            { status: 500 }
                        )
                    );
                    return;
                }

                try {
                    const result = JSON.parse(dataString);
                    resolve(NextResponse.json(result));
                } catch (e) {
                    console.error("Failed to parse Python output:", dataString);
                    resolve(
                        NextResponse.json(
                            { error: "Invalid response from analyzer" },
                            { status: 500 }
                        )
                    );
                }
            });
        });

    } catch (error) {
        console.error("Error in emotion analysis API:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
