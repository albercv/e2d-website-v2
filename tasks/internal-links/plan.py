"""Enlazado interno del blog: cada edición es (texto exacto actual -> texto nuevo).

python3 plan.py check   comprueba que cada texto actual aparece una sola vez
python3 plan.py render  genera mapa.md para revisar
python3 plan.py apply   copia de seguridad y aplicación (solo volumen)
"""
import glob, os, re, shutil, sys, time

VOL = "/var/lib/e2d-content/posts"
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "content"))
BACKUP = "/var/backups/e2d-posts-edited"

F = "de-atender-curiosos-a-cerrar-clientes-la-web-de-ferdy"
COL = "anthropic-colossus-mas-compute-para-claude"
BLOG = "llevo-meses-sin-abrir-el-editor-de-mi-blog-publico-hablando-con-claude"
FASES = "agentes-verticales-por-fases-35x-mas-roi-que-el-despliegue-completo"
SAM = "software-a-medida-para-pymes-por-que-2026-es-el-ano-de-dar-el-salto"
CFSB = "lo-que-anthropic-no-te-cuenta-sobre-claude-for-small-business"
BENCH = "benchmarks-de-ia-el-modelo-ya-no-es-lo-que-importa-el-agente-si"
ROTO = "la-ia-no-arregla-un-proceso-roto"
MCP = "tu-ia-no-sirve-si-no-habla-con-tus-programas"
AUTO = "automatizaciones-para-empresas-con-ia-dos-casos-reales"
BORIS = "los-cinco-arquetipos-de-boris-cherny-no-son-cinco-puestos-de-trabajo"
AGENTE = "cual-es-el-mejor-agente-de-ia"
MARCA = "claude-empieza-a-marcar-lo-que-escribe-que-significa-para-tu-empresa"
WEB = "elementos-esenciales-de-una-pagina-web-profesional"
DONDE = "donde-contratar-un-servicio-de-diseno-web-personalizado"
VERANO = "software-a-medida-para-pymes-que-cambio-en-verano-de-2026"
CVG = "claude-vs-chatgpt-nos-estan-vendiendo-mas-inferencia"
DOCS = "chatgpt-con-documentos-de-tu-empresa-cuando-no-basta"
ODIN = "cerebro-digital-empresarial-que-es-el-proyecto-odin"
GEST = "gestion-documental-con-ia-odin-busca-en-10-anos-de-casos"
PROD = "ia-y-productividad-por-que-no-trabajaras-menos-con-ella"
RAG = "rag-con-muchos-documentos-como-logro-un-92-de-acierto"
ARTE = "convertir-un-artefact-de-claude-en-app-de-escritorio"
PERS = "software-personal-crear-tus-propias-herramientas-con-ia"
SABIOS = "consejo-de-sabios-ia-como-evitar-que-te-de-la-razon"
CACHE = "prompt-caching-en-agentes-de-ia-donde-se-pierde-el-dinero"
VID = "editar-videos-con-ia-en-mac-gratis-y-de-codigo-abierto"
DUP = "software-personal-crea-tus-herramientas-con-ia-en-tu-pyme"

F_E = "from-fielding-curious-visitors-to-closing-clients-ferdys-website"
COL_E = "anthropic-colossus-more-compute-for-claude"
BLOG_E = "i-havent-opened-my-blog-editor-in-months-i-publish-by-talking-to-claude"
FASES_E = "phased-vertical-agents-35x-more-roi-than-full-deployment"
SAM_E = "custom-software-for-smes-why-2026-is-the-year-to-make-the-leap"
CFSB_E = "what-anthropic-isnt-telling-you-about-claude-for-small-business"
BENCH_E = "ai-benchmarks-the-model-is-no-longer-what-matters-the-agent-is"
ROTO_E = "ai-wont-fix-a-broken-process"
MCP_E = "your-ai-is-useless-if-it-cant-talk-to-your-programs"
AUTO_E = "ai-automation-for-business-two-real-world-examples"
BORIS_E = "boris-chernys-5-team-archetypes-are-not-5-job-titles"
AGENTE_E = "what-is-the-best-ai-coding-agent-7156-prs-compared"
MARCA_E = "claude-text-watermarking-what-it-means-for-your-business"
WEB_E = "essential-elements-of-a-professional-website"
DONDE_E = "where-to-hire-custom-web-design-services"
VERANO_E = "build-vs-buy-software-what-changed-in-summer-2026"
CVG_E = "claude-vs-chatgpt-are-we-being-sold-more-inference"
DOCS_E = "chatgpt-with-company-documents-when-its-not-enough"
ODIN_E = "company-digital-brain-what-is-project-odin"
GEST_E = "ai-document-management-odin-searches-10-years-of-cases"
PROD_E = "ai-and-productivity-why-you-wont-work-less"
RAG_E = "rag-with-large-document-sets-how-i-reach-92-accuracy"
ARTE_E = "turn-a-claude-artifact-into-a-desktop-app"
PERS_E = "personal-software-build-your-own-tools-with-ai"
SABIOS_E = "ai-council-how-to-stop-ai-from-agreeing-with-you"
CACHE_E = "prompt-caching-for-ai-agents-where-the-money-leaks"
VID_E = "edit-videos-with-ai-on-mac-free-and-open-source"

# Repo (content/*.mdx)
R_AGIL = "desarrollo-agil-transformacion-empresarial"
R_DEVOPS = "automatizacion-devops-eficiencia-empresarial"
R_MICRO = "arquitectura-microservicios-sistemas-escalables"
R_CLOUD = "desarrollo-cloud-native-guia-empresarial"
R_AGIL_E = "agile-development-business-transformation"
R_DEVOPS_E = "devops-automation-enterprise-efficiency"
R_MICRO_E = "microservices-architecture-scalable-systems"
R_CLOUD_E = "cloud-native-development-enterprise-guide"
REPO_SLUGS = {R_AGIL, R_DEVOPS, R_MICRO, R_CLOUD, R_AGIL_E, R_DEVOPS_E, R_MICRO_E, R_CLOUD_E}

def es(slug, anchor):
    return f"[{anchor}](/es/blog/{slug})"

def en(slug, anchor):
    return f"[{anchor}](/en/blog/{slug})"

EDITS = []  # (lang, slug, old, new, kind)

def add(lang, slug, tail, sentence):
    EDITS.append((lang, slug, tail, f"{tail} {sentence}", "frase nueva"))

def link(lang, slug, old, new, kind="enlace sobre texto existente"):
    EDITS.append((lang, slug, old, new, kind))

# ---------------- ES ----------------
add("es", F, "Necesitas una web que **haga el trabajo previo por ti**.",
    f"Antes de encargarla, revisa los {es(WEB, 'elementos esenciales de una página web profesional')} y {es(DONDE, 'dónde contratar un diseño web personalizado')}.")
add("es", WEB, "Te falta una que haga el trabajo previo por ti.",
    f"El siguiente paso es saber {es(DONDE, 'dónde contratar un diseño web personalizado')} y qué preguntar antes de firmar.")
add("es", SAM, "El coste de construir un sistema a medida para tu negocio está bajando, y los plazos también.",
    f"Lo que ha pasado desde entonces lo cuento en {es(VERANO, 'qué cambió en el software a medida para pymes en verano de 2026')}.")
add("es", SAM, "puede tener captación automática las 24 horas.",
    f"Hay ejemplos aterrizados en {es(AUTO, 'dos casos reales de automatizaciones con IA para empresas')}.")
add("es", CFSB, "Se incluye sin coste extra en cualquier plan **Team o Enterprise**.",
    f"Si buscas algo más pequeño, puedes {es(ARTE, 'convertir un artefacto de Claude en app de escritorio')}.")
add("es", CFSB, "Conceptualmente no es complicado. Es trabajo.",
    f"Qué es MCP y qué riesgos tiene lo explico en {es(MCP, 'tu IA no sirve si no habla con tus programas')}.")
add("es", CFSB, "Es exactamente lo que Anthropic hizo para EE. UU. Y todavía no ha hecho para nosotros.",
    f"Mi recomendación es construirlo {es(FASES, 'por fases, con un agente vertical cada vez')}.")
add("es", MCP, "Es un punto de conexión común que entienden todos los asistentes serios del mercado.",
    f"Un ejemplo propio: con este estándar {es(BLOG, 'publico en mi blog hablando con Claude')}.")
add("es", MCP, "Tus integraciones siguen valiendo.",
    f"Así conecto también {es(GEST, 'Odín, mi gestor documental con IA')}.")
add("es", BLOG, "Tus sistemas no necesitan saber nada de IA.",
    f"Qué gana una empresa con esto, y qué riesgos tiene, lo cuento en {es(MCP, 'tu IA no sirve si no habla con tus programas')}.")
add("es", BLOG, "decidir qué contar y cómo— sigue siendo mío.",
    f"Con el vídeo hago algo parecido: {es(VID, 'lo edito con IA en mi propio Mac')}.")
add("es", BLOG, 'pasa a ser *"se lo digo a Claude"*.',
    f"Y cuando lo que falta es la herramienta, puedes {es(PERS, 'crear tus propias herramientas con IA')}.")
add("es", FASES, "**solo el 23% de las empresas que despliegan agentes de IA captura un ROI significativo**.",
    f"Parte de ese coste es evitable: mira {es(CACHE, 'dónde se pierde el dinero con el prompt caching')}.")
add("es", FASES, "El problema es de método.",
    f"Es lo mismo que pasa cuando se pone {es(ROTO, 'IA encima de un proceso roto')}.")
add("es", FASES, "el problema no es la tecnología: es la expectativa.",
    f"Y si le pides a la IA que valore tu idea, recuerda que {es(SABIOS, 'tiende a darte la razón')}.")
add("es", BENCH, "lo que mueve la aguja es la combinación.",
    f"Con pull requests reales pasa algo parecido: {es(AGENTE, 'cuál es el mejor agente de IA depende de la tarea')}.")
add("es", BENCH, "Mismo trabajo, orden de magnitud menos por token, gracias al agente.",
    f"El coste del modelo puntero lo miré aparte en {es(CVG, 'Claude vs ChatGPT: ¿nos están vendiendo más inferencia?')}.")
add("es", BENCH, "El gasto evitable no está en el modelo, está en cómo lo enchufas.",
    f"Un caso concreto: {es(CACHE, 'el dinero que se pierde cuando el prompt caching está mal montado')}.")
add("es", AGENTE, "La buena es: mejor para qué.",
    f"Y el mismo modelo rinde distinto según el agente que lo envuelve, como conté en {es(BENCH, 'benchmarks de IA: el agente importa más que el modelo')}.")
add("es", AGENTE, "el coste real de un agente no es su suscripción, son las horas de revisión que genera.",
    f"En iteraciones apunta en la misma dirección mi comparativa de {es(CVG, 'Claude y ChatGPT')}.")
add("es", CVG, "**el más caro es siempre Anthropic**.",
    f"Eso sí, {es(BENCH, 'el agente que envuelve al modelo puede cambiar el ranking')}.")
add("es", CVG, "para posicionarse como los mejores.",
    f"En mayo, Anthropic ya había anunciado {es(COL, 'más capacidad de cómputo para Claude con Colossus')}.")
add("es", CVG, "que ahora mismo son Gemini y ChatGPT.",
    f"Si quieres datos de código real, aquí tienes {es(AGENTE, 'cuál es el mejor agente de IA según 7.156 pull requests')}.")
add("es", COL, "debe ser fiable, disponible y escalable.",
    f"Si Claude ya forma parte de tu trabajo, mira también {es(MARCA, 'qué significa que Claude marque lo que escribe')}.")
add("es", COL, "soporte enterprise, regiones de inferencia y capacidad de integración.",
    f"Y no mires solo el modelo: {es(BENCH, 'el ranking cambia según el agente que lo envuelve')}.")
add("es", MARCA, "la transparencia frente a tus usuarios es tu responsabilidad, no la de Anthropic.",
    f"Las fechas del resto de obligaciones están en {es(VERANO, 'qué cambió en el software a medida para pymes en verano de 2026')}.")
link("es", MARCA, "para automatizar su publicación.", f"para {es(BLOG, 'automatizar su publicación')}.")
add("es", BORIS, "Quien vende inferencia tiene un incentivo que no coincide con el tuyo.",
    f"Ya planteé esa duda al preguntarme {es(CVG, 'si Claude y ChatGPT nos están vendiendo más inferencia')}.")
add("es", BORIS, "Ese chequeo cuesta media hora y no requiere tocar ni una nómina.",
    f"El mismo cambio de fronteras se ve en el {es(PERS, 'software personal que cada departamento se construye con IA')}.")
add("es", ROTO, "Lo demás es ruido.",
    f"Y aunque la mejora sea real, {es(PROD, 'el tiempo ahorrado no suele convertirse en tiempo libre')}.")
add("es", ROTO, "La da haber ordenado el proceso antes de automatizarlo.",
    f"Y se automatiza mejor {es(FASES, 'por fases, midiendo cada una')}.")
add("es", AUTO, "Y no te ata a un proveedor del que luego no puedes salir.",
    f"Antes de automatizar nada, comprueba además que no sea {es(ROTO, 'un proceso roto, porque la IA no lo arregla')}.")
add("es", AUTO, "lo que otro modelo ya hace solo.",
    f"Si lo que quieres no es analizar un vídeo sino editarlo, tengo {es(VID, 'una app para editar vídeos con IA en Mac')}.")
add("es", DOCS, "Si tu empresa tiene más documentación que eso, un proyecto se te queda corto.",
    f"Y con muchos documentos el reto ya no es subirlos, sino acertar: {es(RAG, 'así logro un 92 % de acierto')}.")
add("es", DOCS, "lo que sube un empleado a su proyecto no lo ve el resto.",
    f"La alternativa la explico en {es(ODIN, 'qué es un cerebro digital empresarial')}.")
add("es", DOCS, "conocimiento centralizado y accesible desde cualquier lugar, y propiedad de la empresa.",
    f"Puedes ver {es(GEST, 'a Odín buscando en 10 años de casos')}.")
add("es", ODIN, "y te la ofrece cuando le expones el caso que estás tratando de resolver.",
    f"Puedes verlo funcionando en {es(GEST, 'gestión documental con IA: Odín busca en 10 años de casos')}.")
add("es", RAG, "me ha hecho trabajar más duro para que Odín salga adelante.**",
    f"Si no conoces el proyecto, {es(ODIN, 'Odín es un cerebro digital empresarial')}.")
add("es", PROD, "sino como trabajar diferente.**",
    f"Qué significa eso para el reparto de tareas en un equipo lo trato en {es(BORIS, 'los cinco arquetipos de Boris Cherny')}.")
link("es", ARTE,
    f" y en [software personal en tu pyme](https://evolve2digital.com/es/blog/{DUP}).", ".",
    "quitar enlace al duplicado")

# ---------------- EN ----------------
add("en", F_E, "You need a website that **does the groundwork for you**.",
    f"Before you commission one, check the {en(WEB_E, 'essential elements of a professional website')} and {en(DONDE_E, 'where to hire custom web design services')}.")
add("en", WEB_E, "You need one that does the groundwork for you.",
    f"The next step is knowing {en(DONDE_E, 'where to hire custom web design services')} and what to ask before you sign.")
add("en", SAM_E, "The cost of building a custom system for your business is dropping, and so are the timelines.",
    f"I cover what has happened since then in {en(VERANO_E, 'build vs buy software: what changed in summer 2026')}.")
add("en", SAM_E, "can have automatic lead capture around the clock.",
    f"You can see this in practice in {en(AUTO_E, 'two real examples of AI automation for business')}.")
add("en", CFSB_E, "Included at no extra cost on any **Team or Enterprise** plan.",
    f"If you're after something smaller, you can {en(ARTE_E, 'turn a Claude artifact into a desktop app')}.")
add("en", CFSB_E, "or you wait for someone else to ship them.",
    f"I explain what MCP is and what risks it carries in {en(MCP_E, 'your AI is useless if it cannot talk to your programs')}.")
add("en", CFSB_E, "It's exactly what they haven't built for the rest of us yet.",
    f"My advice is to build it {en(FASES_E, 'in phases, one vertical agent at a time')}.")
add("en", MCP_E, "It's a common connection point that every serious assistant on the market understands.",
    f"An example of my own: with this standard {en(BLOG_E, 'I publish on my blog by talking to Claude')}.")
add("en", MCP_E, "Your integrations still hold their value.",
    f"That is also how I connect {en(GEST_E, 'Odin, my AI document manager')}.")
add("en", BLOG_E, "Your systems don't need to know anything about AI.",
    f"I cover what a company gains from this, and what it risks, in {en(MCP_E, 'your AI is useless if it cannot talk to your programs')}.")
add("en", BLOG_E, "What adds value — deciding what to say and how — stays mine.",
    f"I do something similar with video: {en(VID_E, 'I edit it with AI on my own Mac')}.")
add("en", BLOG_E, 'becomes *"I\'ll just tell Claude"*.',
    f"And when what's missing is the tool itself, you can {en(PERS_E, 'build your own tools with AI')}.")
add("en", FASES_E, "**only 23% of companies that deploy AI agents capture significant ROI**.",
    f"Part of that cost is avoidable: see {en(CACHE_E, 'where the money leaks in prompt caching')}.")
add("en", FASES_E, "The problem is method.",
    f"The same thing happens when you put {en(ROTO_E, 'AI on top of a broken process')}.")
add("en", FASES_E, "the problem isn't the technology: it's the expectation.",
    f"And if you ask AI to judge your idea, remember that {en(SABIOS_E, 'it tends to agree with you')}.")
add("en", BENCH_E, "what moves the needle is the combination.",
    f"Real pull requests show something similar: {en(AGENTE_E, 'which AI coding agent is best depends on the task')}.")
add("en", BENCH_E, "Same work, an order of magnitude less per token, thanks to the agent.",
    f"I looked at the cost of the top model separately in {en(CVG_E, 'Claude vs ChatGPT: are we being sold more inference?')}.")
add("en", BENCH_E, "The avoidable spend is not in the model, it is in how you plug it in.",
    f"A concrete case: {en(CACHE_E, 'the money lost when prompt caching is badly set up')}.")
add("en", AGENTE_E, "The right question is: best at what?",
    f"And the same model performs differently depending on the agent around it, as I showed in {en(BENCH_E, 'AI benchmarks: the agent matters more than the model')}.")
add("en", AGENTE_E, "the real cost of an agent isn't its subscription, it's the review hours it generates.",
    f"On iterations, my comparison of {en(CVG_E, 'Claude and ChatGPT')} points the same way.")
add("en", CVG_E, "**the most expensive one is always Anthropic**.",
    f"That said, {en(BENCH_E, 'the agent wrapped around the model can change the ranking')}.")
add("en", CVG_E, "to position themselves as the best.",
    f"Back in May, Anthropic had already announced {en(COL_E, 'more compute for Claude with Colossus')}.")
add("en", CVG_E, "which right now are Gemini and ChatGPT.",
    f"If you want data from real code, here is {en(AGENTE_E, 'the best AI coding agent according to 7,156 pull requests')}.")
add("en", COL_E, "it needs to be reliable, available and scalable.",
    f"If Claude is already part of your work, also see {en(MARCA_E, 'what Claude text watermarking means for your business')}.")
add("en", COL_E, "enterprise support, inference regions and integration capability.",
    f"And don't look at the model alone: {en(BENCH_E, 'the ranking changes with the agent wrapped around it')}.")
add("en", MARCA_E, "transparency toward your users is your responsibility, not Anthropic's.",
    f"The dates for the other obligations are in {en(VERANO_E, 'build vs buy software: what changed in summer 2026')}.")
link("en", MARCA_E, "to automate publishing them.", f"to {en(BLOG_E, 'automate publishing them')}.")
add("en", BORIS_E, "Whoever sells inference has an incentive that doesn't match yours.",
    f"I raised that doubt when asking {en(CVG_E, 'whether Claude and ChatGPT are selling us more inference')}.")
add("en", BORIS_E, "That check takes half an hour and doesn't require touching a single paycheck.",
    f"The same blurring of roles shows up in the {en(PERS_E, 'personal software each department builds with AI')}.")
add("en", ROTO_E, "Everything else is noise.",
    f"And even when the gain is real, {en(PROD_E, 'the time saved rarely turns into free time')}.")
add("en", ROTO_E, "It comes from having put the process in order before automating it.",
    f"And automation works better {en(FASES_E, 'in phases, measuring each one')}.")
add("en", AUTO_E, "And it doesn't tie you to a vendor you can't leave later.",
    f"Before automating anything, also check that it isn't {en(ROTO_E, 'a broken process, because AI will not fix it')}.")
add("en", AUTO_E, "what another model already does on its own.",
    f"If what you want is not to analyze a video but to edit it, I have {en(VID_E, 'an app to edit videos with AI on Mac')}.")
add("en", DOCS_E, "If your company has more documentation than that, a project will fall short.",
    f"And with lots of documents the challenge is no longer uploading them but getting the answers right: {en(RAG_E, 'this is how I reach 92% accuracy')}.")
add("en", DOCS_E, "what one employee uploads to their project, the others can't see.",
    f"I explain the alternative in {en(ODIN_E, 'what an enterprise digital brain is')}.")
add("en", DOCS_E, "knowledge that is centralized, accessible from anywhere, and owned by the company.",
    f"You can see {en(GEST_E, 'Odin searching 10 years of cases')}.")
add("en", ODIN_E, "and offers it to you when you lay out the case you're trying to solve.",
    f"You can see it running in {en(GEST_E, 'AI document management: Odin searches 10 years of cases')}.")
add("en", RAG_E, "it made me work harder to get Odin off the ground.**",
    f"If you don't know the project, {en(ODIN_E, 'Odin is an enterprise digital brain')}.")
add("en", PROD_E, "but as working differently.**",
    f"I look at what that means for how a team splits its work in {en(BORIS_E, 'the 5 team archetypes of Boris Cherny')}.")

# ---------------- REPO (git, requiere PR y despliegue) ----------------
link("es", R_AGIL, "- Implementación de prácticas DevOps", f"- Implementación de {es(R_DEVOPS, 'prácticas DevOps')}")
add("es", R_AGIL, "tu empresa puede lograr los mismos resultados transformacionales.",
    f"Y si necesitas que alguien lo construya, mira {es(SAM, 'por qué hacer software a medida para tu pyme')}.")
link("es", R_DEVOPS, "- Arquitectura de microservicios", f"- {es(R_MICRO, 'Arquitectura de microservicios')}")
add("es", R_DEVOPS, "a través de eficiencia, confiabilidad y agilidad mejoradas.",
    f"Si el siguiente paso es la nube, sigue con la {es(R_CLOUD, 'guía de desarrollo cloud-native')}.")
add("es", R_DEVOPS, "sigue con la [guía de desarrollo cloud-native](/es/blog/desarrollo-cloud-native-guia-empresarial).",
    f"Y para organizar al equipo que lo lleva, mira el {es(R_AGIL, 'desarrollo ágil en procesos empresariales')}.")
link("es", R_MICRO, "Los microservicios requieren prácticas sólidas de DevOps.",
     f"Los microservicios requieren {es(R_DEVOPS, 'prácticas sólidas de DevOps')}.")
add("es", R_MICRO, "donde toda la funcionalidad se empaqueta en una sola unidad desplegable.",
    f"Es además uno de los pilares del {es(R_CLOUD, 'desarrollo cloud-native')}.")
link("es", R_CLOUD, "**1. Arquitectura de Microservicios**", f"**1. {es(R_MICRO, 'Arquitectura de Microservicios')}**")
link("es", R_CLOUD, "**4. Integración DevOps**", f"**4. {es(R_DEVOPS, 'Integración DevOps')}**")
link("en", R_AGIL_E, "- Implement DevOps practices", f"- Implement {en(R_DEVOPS_E, 'DevOps practices')}")
add("en", R_AGIL_E, "your business can achieve the same transformational results.",
    f"And if you need someone to build it, see {en(SAM_E, 'why custom software makes sense for SMEs')}.")
link("en", R_DEVOPS_E, "- Microservices architecture", f"- {en(R_MICRO_E, 'Microservices architecture')}")
add("en", R_DEVOPS_E, "through improved efficiency, reliability, and agility.",
    f"If your next step is the cloud, continue with the {en(R_CLOUD_E, 'cloud-native development guide')}.")
add("en", R_DEVOPS_E, "continue with the [cloud-native development guide](/en/blog/cloud-native-development-enterprise-guide).",
    f"And to organize the team behind it, see {en(R_AGIL_E, 'agile development in business processes')}.")
link("en", R_MICRO_E, "Microservices require strong DevOps practices.",
     f"Microservices require {en(R_DEVOPS_E, 'strong DevOps practices')}.")
add("en", R_MICRO_E, "where all functionality is packaged into a single deployable unit.",
    f"It is also one of the pillars of {en(R_CLOUD_E, 'cloud-native development')}.")
link("en", R_CLOUD_E, "**1. Microservices Architecture**", f"**1. {en(R_MICRO_E, 'Microservices Architecture')}**")
link("en", R_CLOUD_E, "**4. DevOps Integration**", f"**4. {en(R_DEVOPS_E, 'DevOps Integration')}**")


def path_of(slug):
    return os.path.join(REPO if slug in REPO_SLUGS else VOL, slug + ".mdx")

def split(text):
    m = re.match(r"^---\n.*?\n---\n", text, re.S)
    return text[: m.end()], text[m.end():]

def check():
    bad, bodies = [], {}
    for lang, slug, old, new, _ in EDITS:
        p = path_of(slug)
        if not os.path.exists(p):
            bad.append((slug, "NO EXISTE", "")); continue
        body = bodies.setdefault(slug, split(open(p).read())[1])
        n = body.count(old)
        if n != 1: bad.append((slug, n, old[:80]))
        else: bodies[slug] = body.replace(old, new)
        for target in re.findall(r"\]\(/(es|en)/blog/([a-z0-9-]+)\)", new):
            tp = path_of(target[1])
            fm = split(open(tp).read())[0] if os.path.exists(tp) else ""
            if not fm or "published: false" in fm or target[1] == DUP or target[0] != lang \
               or not re.search(rf"^locale: ['\"]?{lang}", fm, re.M):
                bad.append((slug, "DESTINO MALO", "/".join(target)))
    return bad, bodies

def outbound(body):
    return set(re.findall(r"(?:https://evolve2digital\.com)?/(?:es|en)/blog/([a-z0-9-]+)\)", body))

def stats(bodies):
    for lang in ("es", "en"):
        posts = {}
        for p in glob.glob(VOL + "/*.mdx") + glob.glob(REPO + "/*.mdx"):
            slug = os.path.basename(p)[:-4]
            fm, body = split(open(p).read())
            if "published: false" in fm or slug == DUP or not re.search(rf"^locale: ['\"]?{lang}", fm, re.M):
                continue
            posts[slug] = (outbound(body), outbound(bodies.get(slug, body)))
        for i, label in ((0, "antes"), (1, "después")):
            linked = set().union(*(v[i] - {k} for k, v in posts.items()))
            print(f"{lang} {label}: {len(posts)} artículos, sin salida {sum(not v[i] for v in posts.values())},"
                  f" sin entrada {len(set(posts) - linked)}")

def render():
    out = ["# Mapa de enlazado interno (pendiente de OK)", "",
           "En **negrita**, lo que se añade. El resto ya está en el artículo. Enlaces relativos (misma pestaña).",
           "Para aprobar: «OK todo», «OK solo volumen» o los números a quitar (por ejemplo «sin ES 7 ni EN 12»).", ""]
    groups = [("Volumen, español", lambda l, s: l == "es" and s not in REPO_SLUGS),
              ("Volumen, inglés", lambda l, s: l == "en" and s not in REPO_SLUGS),
              ("Repositorio (necesita PR y despliegue)", lambda l, s: s in REPO_SLUGS)]
    for title, match in groups:
        out += [f"## {title}", ""]
        seen = []
        for e in EDITS:
            if match(e[0], e[1]) and e[1] not in seen: seen.append(e[1])
        for n, slug in enumerate(seen, 1):
            out += [f"### {n}. `{slug}`", ""]
            for lang, s, old, new, kind in EDITS:
                if s != slug: continue
                if kind == "frase nueva":
                    tail = old.replace('*', '')
                    out += [f"- Tras «{'…' + tail[-70:] if len(tail) > 70 else tail}»:", f"  **{new[len(old) + 1:]}**"]
                elif kind == "quitar enlace al duplicado":
                    out += [f"- Quitar: `{old.strip()}` (queda solo el enlace al artículo que se conserva)"]
                else:
                    out += [f"- Sin palabras nuevas: «{old.replace('**', '')}» → {new}"]
            out.append("")
    open(os.path.join(os.path.dirname(__file__), "mapa.md"), "w").write("\n".join(out))

def apply(repo=False):
    bad, _ = check()
    if bad: sys.exit(f"No se aplica nada: {bad}")
    stamp = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())
    for slug in dict.fromkeys(e[1] for e in EDITS if (e[1] in REPO_SLUGS) == repo):
        p = path_of(slug)
        shutil.copy2(p, os.path.join(BACKUP, f"{slug}.{stamp}.pre-links.mdx"))
        head, body = split(open(p).read())
        for _, s, old, new, _ in EDITS:
            if s == slug: body = body.replace(old, new, 1)
        with open(p, "r+") as fh:  # in place: keeps owner and mode
            fh.write(head + body); fh.truncate()
        print("ok", slug)

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "check"
    if cmd == "apply": apply()
    elif cmd == "apply-repo": apply(repo=True)
    else:
        bad, bodies = check()
        print(f"{len(EDITS)} ediciones; problemas: {len(bad)}")
        for b in bad: print("  ", b)
        stats(bodies)
        if cmd == "render": render()
