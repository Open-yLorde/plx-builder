export function parsePLX(input) {
    const tokens = input
        .split("\n")
        .map(l => l.trim())
        .filter(l => l.length > 0);

    let i = 0;

    const RAW_TAGS = ["style", "script"];
    const SELF_CLOSING = ["link", "img", "meta", "br", "hr", "input"];

    function parseAttrs(lines) {
        const attrs = {};
        const text = lines.join(" ");

        const regex = /(\w+)\s*:\s*"((?:[^"\\]|\\.)*)"/g;

        let match;
        while ((match = regex.exec(text)) !== null) {
            attrs[match[1]] = match[2];
        }

        return attrs;
    }

    function attrsToString(attrs) {
        return Object.entries(attrs)
            .map(([k, v]) => `${k}="${v}"`)
            .join(" ");
    }

    function isText(line) {
        return (
            !line.includes("[") &&
            !line.endsWith(";") &&
            !line.endsWith(":") &&
            !line.includes("=")
        );
    }

    function parseNode() {
        if (i >= tokens.length) return "";

        let line = tokens[i];

        // TEXTO
        if (isText(line)) {
            i++;
            return line;
        }

        // INLINE "=" (h1=Hello;)
        if (line.includes("=") && line.endsWith(";") && !line.includes("[")) {
            const [tag, value] = line.split("=");
            const content = value.replace(";", "").trim();
            i++;
            return `<${tag.trim()}>${content}</${tag.trim()}>`;
        }

        // INLINE ":" (title: "Example";)
        if (line.includes(":") && line.endsWith(";") && !line.includes("[") && line.includes('"')) {
            const [tag, value] = line.split(":");
            const content = value.replace(";", "").trim().replace(/"/g, "");
            i++;
            return `<${tag.trim()}>${content}</${tag.trim()}>`;
        }

        // TAG COM ATRIBUTOS INLINE SELF-CLOSING (ex: link[...];)
        if (line.includes("[") && line.includes("];")) {
            const tag = line.split("[")[0];

            let attrLines = [line];
            while (!tokens[i].includes("];")) {
                i++;
                attrLines.push(tokens[i]);
            }

            const attrs = parseAttrs(attrLines);
            i++;

            return `<${tag}${attrsToString(attrs) ? " " + attrsToString(attrs) : ""} />`;
        }

        // TAG COM ATRIBUTOS (normal)
        if (line.includes("[") && line.includes("]:")) {
            const tag = line.split("[")[0];

            let attrLines = [line];
            while (!tokens[i].includes("]:")) {
                i++;
                attrLines.push(tokens[i]);
            }

            const attrs = parseAttrs(attrLines);
            i++; // pula abertura

            // 🔥 RAW TAG (style/script)
            if (RAW_TAGS.includes(tag)) {
                let raw = [];

                while (i < tokens.length && tokens[i] !== `${tag};`) {
                    raw.push(tokens[i]);
                    i++;
                }

                i++; // fecha tag

                return `<${tag}${attrsToString(attrs) ? " " + attrsToString(attrs) : ""}>\n${raw.join("\n")}\n</${tag}>`;
            }

            let children = [];

            while (i < tokens.length && tokens[i] !== `${tag};`) {
                children.push(parseNode());
            }

            i++;

            if (SELF_CLOSING.includes(tag)) {
                return `<${tag}${attrsToString(attrs) ? " " + attrsToString(attrs) : ""} />`;
            }

            return `<${tag}${attrsToString(attrs) ? " " + attrsToString(attrs) : ""}>${children.join("")}</${tag}>`;
        }

        // TAG SEM ATRIBUTOS
        if (line.endsWith(":")) {
            const tag = line.replace(":", "");
            i++;

            // 🔥 RAW TAG
            if (RAW_TAGS.includes(tag)) {
                let raw = [];

                while (i < tokens.length && tokens[i] !== `${tag};`) {
                    raw.push(tokens[i]);
                    i++;
                }

                i++;

                return `<${tag}>\n${raw.join("\n")}\n</${tag}>`;
            }

            let children = [];

            while (i < tokens.length && tokens[i] !== `${tag};`) {
                children.push(parseNode());
            }

            i++;

            if (SELF_CLOSING.includes(tag)) return `<${tag} />`;

            return `<${tag}>${children.join("")}</${tag}>`;
        }

        i++;
        return "";
    }

    return parseNode();
}