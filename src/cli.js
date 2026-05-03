#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { parsePLX } from "./parser.js";

const inputFile = process.argv[2];
const outDir = process.argv[3] || "dist";

if (!inputFile) {
    console.log("Uso: plx build <arquivo.plx> [output]");
    process.exit(1);
}

const content = fs.readFileSync(inputFile, "utf-8");

const html = parsePLX(content);

// cria pasta dist
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

// nome do arquivo
const fileName = path.basename(inputFile, ".plx") + ".html";
const outputPath = path.join(outDir, fileName);

fs.writeFileSync(outputPath, html);

console.log(`✅ Build concluído: ${outputPath}`);