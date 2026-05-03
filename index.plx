html[lang:"pt-BR"]:
    head:
        title=PLX Example;
        script[type:"text/javascript"]:
            console.log("Hello, world!")
        script;
        script[src:"https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"]:
        script;
    head;

    body[class:"bg-gray-500 flex w-screen h-scren items-center justify-center"]:
        div[class:"bg-gray-600 w-100 h-100 flex rounded-3xl shadow shadow-black shadow-lg justify-center mt-10 items-center align-center"]:
            div[class:"w-full h-full flex items-center justify-center"]:
                h1[class:"text-3xl font-bold"]:
                    PLX Builder
                h1;
            div;
        div;
    body;
html;