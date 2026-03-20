import { useEffect } from 'react'

const bodyHtml = `
    <div class="bg-grid"></div>

    <header>
        <nav class="container">
            <div class="logo">SK</div>
            <ul class="nav-links">
                <li><a href="#experience">Experience</a></li>
                <li><a href="#projects">Projects</a></li>
                <li><a href="#skills">Skills</a></li>
                <li><a href="#contact">Contact</a></li>
            </ul>
        </nav>
    </header>

    <main>
        <!-- Hero Section -->
        <section class="hero">
            <div class="container">
                <div class="hero-tag">👋 Hello, I'm</div>
                <h1>Sachin Kumar <span class="gradient-text">Prasad</span></h1>
                <p class="hero-subtitle">Software Product Developer specializing in full-stack development, with expertise in building scalable patent search engines and data-intensive applications.</p>
                <div class="hero-links">
                    <a href="#contact" class="btn-primary">Get in Touch</a>
                    <div class="social-links">
                        <a href="https://linkedin.com/in/sachin-kumar-prasad" target="_blank" title="LinkedIn">in</a>
                        <a href="https://github.com/sachin-kumar-prasad" target="_blank" title="GitHub">gh</a>
                        <a href="https://leetcode.com/sachin-prasad" target="_blank" title="LeetCode">lc</a>
                    </div>
                </div>
            </div>
        </section>

        <!-- Experience Section -->
        <section id="experience">
            <div class="container">
                <div class="section-header">
                    <div class="section-tag">// MY JOURNEY</div>
                    <h2 class="section-title">Work Experience</h2>
                </div>
                <div class="experience-grid">
                    <div class="experience-card fade-in">
                        <div class="experience-header">
                            <div>
                                <div class="experience-title">Software Product Developer - 2</div>
                                <div class="experience-company">Xlscout • Chandigarh</div>
                            </div>
                            <div class="experience-date">Nov 2022 – Present</div>
                        </div>
                        <ul>
                            <li><strong>Patent Search Engine:</strong> Led development using Vue.js, Node.js, Elasticsearch, MongoDB, and PostgreSQL with optimized APIs and query performance.</li>
                            <li>Managed Elasticsearch index of 156 million documents (21 TB) with complex queries and aggregations.</li>
                            <li>Successfully migrated the application from Vue 2 to Vue 3, improving performance and leveraging Composition API for better code organization.</li>
                            <li><strong>YouTube Caption Search Module:</strong> Built a caption search module using Vue.js and Nest.js with Elasticsearch integration for efficient caption extraction and search functionality.</li>
                            <li><strong>Patent Data Management Tool:</strong> Developed a Go-lang based tool using Go Fiber to export patent data from Elasticsearch to Excel and retrieve XML data from Postgres with GCP integration.</li>
                        </ul>
                    </div>

                    <div class="experience-card fade-in">
                        <div class="experience-header">
                            <div>
                                <div class="experience-title">Contract Senior Software Developer</div>
                                <div class="experience-company">myySports • Remote</div>
                            </div>
                            <div class="experience-date">Feb 2025 – March 2025</div>
                        </div>
                        <ul>
                            <li>Handled Node.js backend server maintenance and feature development for the sports application platform.</li>
                            <li>Implemented user retention features including soft and hard delete functionality with a 30-day grace period for account recovery.</li>
                            <li>Created a user broadcast message service to notify users about their scores and statistics through in-app push notifications.</li>
                            <li>Developed a login reward feature for new users to increase user engagement and app retention rates.</li>
                        </ul>
                    </div>

                    <div class="experience-card fade-in">
                        <div class="experience-header">
                            <div>
                                <div class="experience-title">Assistant System Engineer</div>
                                <div class="experience-company">Tata Consultancy Services • Bangalore</div>
                            </div>
                            <div class="experience-date">Oct 2021 – Nov 2022</div>
                        </div>
                        <ul>
                            <li>Designed and implemented the application interface utilizing React.js, ensuring an intuitive and engaging user experience for a client-facing application.</li>
                            <li>Engineered RESTful APIs using Node.js, streamlining and automating reimbursement processes for client users, optimizing efficiency and user satisfaction.</li>
                            <li>Demonstrated exceptional responsiveness and efficiency in handling new work requests at the Help Desk, consistently meeting defined response times. Maintained a customer satisfaction rating consistently above 90 percent.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>

        <!-- Projects Section -->
        <section id="projects">
            <div class="container">
                <div class="section-header">
                    <div class="section-tag">// WHAT I'VE BUILT</div>
                    <h2 class="section-title">Featured Projects</h2>
                </div>
                <div class="projects-grid">
                    <div class="project-card fade-in">
                        <div class="project-header">
                            <div class="project-icon">📅</div>
                            <div class="project-links">
                                <a href="https://calendar-and-events.netlify.app" target="_blank" title="Live Demo">🔗</a>
                                <a href="https://github.com/Sachin-Prasad-29/calendar-and-events-app" target="_blank" title="Repository">📁</a>
                            </div>
                        </div>
                        <h3 class="project-title">Calendar and Events</h3>
                        <p class="project-description">A Calendar app using to create events, tasks & reminder with friends. Full-stack event management system with OTP-based registration and collaborative planning features.</p>
                        <div class="project-tech">
                            <span class="tech-tag">HTML</span>
                            <span class="tech-tag">CSS</span>
                            <span class="tech-tag">JavaScript</span>
                            <span class="tech-tag">Vue.js</span>
                            <span class="tech-tag">Vuetify</span>
                            <span class="tech-tag">Express</span>
                            <span class="tech-tag">MongoDB</span>
                        </div>
                    </div>

                    <div class="project-card fade-in">
                        <div class="project-header">
                            <div class="project-icon">🎯</div>
                            <div class="project-links">
                                <a href="https://github.com/Sachin-Prasad-29/easy-do-server" target="_blank" title="Repository">📁</a>
                            </div>
                        </div>
                        <h3 class="project-title">Easy-do Server</h3>
                        <p class="project-description">Jira-like tool for managing application development life cycles with robust ticketing system for tracking tasks, issues, and bugs. Features intuitive interface for project initiation and team management.</p>
                        <div class="project-tech">
                            <span class="tech-tag">Node.js</span>
                            <span class="tech-tag">Express</span>
                            <span class="tech-tag">MongoDB</span>
                            <span class="tech-tag">REST API</span>
                        </div>
                    </div>

                    <div class="project-card fade-in">
                        <div class="project-header">
                            <div class="project-icon">👥</div>
                            <div class="project-links">
                                <a href="https://meeting-application-29.netlify.app" target="_blank" title="Live Demo">🔗</a>
                                <a href="https://github.com/Sachin-Prasad-29/Meetings-Applications" target="_blank" title="Repository">📁</a>
                            </div>
                        </div>
                        <h3 class="project-title">Meeting Application</h3>
                        <p class="project-description">A Meeting Application used to create meeting with other members and teams.</p>
                        <div class="project-tech">
                            <span class="tech-tag">HTML</span>
                            <span class="tech-tag">CSS</span>
                            <span class="tech-tag">JavaScript</span>
                            <span class="tech-tag">Vue.js</span>
                        </div>
                    </div>

                    <div class="project-card fade-in">
                        <div class="project-header">
                            <div class="project-icon">🎮</div>
                            <div class="project-links">
                                <a href="https://game-store-29.netlify.app" target="_blank" title="Live Demo">🔗</a>
                                <a href="https://github.com/Sachin-Prasad-29/Game-Store" target="_blank" title="Repository">📁</a>
                            </div>
                        </div>
                        <h3 class="project-title">Game Store</h3>
                        <p class="project-description">A static page for the game store build for the landing page. Which showcase different games.</p>
                        <div class="project-tech">
                            <span class="tech-tag">HTML</span>
                            <span class="tech-tag">CSS</span>
                            <span class="tech-tag">Bootstrap</span>
                        </div>
                    </div>

                    <div class="project-card fade-in">
                        <div class="project-header">
                            <div class="project-icon">🛒</div>
                            <div class="project-links">
                                <a href="https://grocery-bud-react-js.netlify.app" target="_blank" title="Live Demo">🔗</a>
                                <a href="https://github.com/Sachin-Prasad-29/10-Grocery-Bud" target="_blank" title="Repository">📁</a>
                            </div>
                        </div>
                        <h3 class="project-title">Grocery Bud</h3>
                        <p class="project-description">A simple React Grocery bud application created using react hooks, can be used to write grocery list.</p>
                        <div class="project-tech">
                            <span class="tech-tag">HTML</span>
                            <span class="tech-tag">CSS</span>
                            <span class="tech-tag">React.js</span>
                        </div>
                    </div>

                    <div class="project-card fade-in">
                        <div class="project-header">
                            <div class="project-icon">🎨</div>
                            <div class="project-links">
                                <a href="https://colorpicker-react.netlify.app" target="_blank" title="Live Demo">🔗</a>
                                <a href="https://github.com/Sachin-Prasad-29/09-Color-Shades-Generator" target="_blank" title="Repository">📁</a>
                            </div>
                        </div>
                        <h3 class="project-title">Color Picker</h3>
                        <p class="project-description">A simple Application used to find the different shades of searched color using Value js library.</p>
                        <div class="project-tech">
                            <span class="tech-tag">HTML</span>
                            <span class="tech-tag">CSS</span>
                            <span class="tech-tag">React.js</span>
                            <span class="tech-tag">Values.js</span>
                        </div>
                    </div>

                    <div class="project-card fade-in">
                        <div class="project-header">
                            <div class="project-icon">📊</div>
                            <div class="project-links">
                                <a href="https://project-manager-vue.netlify.app" target="_blank" title="Live Demo">🔗</a>
                                <a href="https://github.com/Sachin-Prasad-29/project-manager" target="_blank" title="Repository">📁</a>
                            </div>
                        </div>
                        <h3 class="project-title">Project Manager</h3>
                        <p class="project-description">A Frontend Project built using Vuetify UI library which can be used to show the team list and project lists.</p>
                        <div class="project-tech">
                            <span class="tech-tag">HTML</span>
                            <span class="tech-tag">CSS</span>
                            <span class="tech-tag">Vue.js</span>
                            <span class="tech-tag">Vuetify</span>
                        </div>
                    </div>

                    <div class="project-card fade-in">
                        <div class="project-header">
                            <div class="project-icon">🍽️</div>
                            <div class="project-links">
                                <a href="https://basic-resturant-js.netlify.app" target="_blank" title="Live Demo">🔗</a>
                                <a href="https://github.com/Sachin-Prasad-29/Resturant-Website-2" target="_blank" title="Repository">📁</a>
                            </div>
                        </div>
                        <h3 class="project-title">Restaurant Page</h3>
                        <p class="project-description">A Frontend Restaurant Project built which shows different menus and items of the Restaurant.</p>
                        <div class="project-tech">
                            <span class="tech-tag">HTML</span>
                            <span class="tech-tag">CSS</span>
                            <span class="tech-tag">JavaScript</span>
                        </div>
                    </div>

                    <div class="project-card fade-in">
                        <div class="project-header">
                            <div class="project-icon">✅</div>
                            <div class="project-links">
                                <a href="https://todo-list-vue-1.netlify.app" target="_blank" title="Live Demo">🔗</a>
                                <a href="https://github.com/Sachin-Prasad-29/Todos-vue-js-app" target="_blank" title="Repository">📁</a>
                            </div>
                        </div>
                        <h3 class="project-title">Todo List 1</h3>
                        <p class="project-description">A Simple todo List build using Vue.js. User can create, mark as completed and Delete the todo.</p>
                        <div class="project-tech">
                            <span class="tech-tag">HTML</span>
                            <span class="tech-tag">CSS</span>
                            <span class="tech-tag">Vue.js</span>
                        </div>
                    </div>

                    <div class="project-card fade-in">
                        <div class="project-header">
                            <div class="project-icon">📝</div>
                            <div class="project-links">
                                <a href="https://todo-list-vuex-2.netlify.app" target="_blank" title="Live Demo">🔗</a>
                                <a href="https://github.com/Sachin-Prasad-29/todos-vuex-app" target="_blank" title="Repository">📁</a>
                            </div>
                        </div>
                        <h3 class="project-title">Todo List 2</h3>
                        <p class="project-description">A Simple todo List build using Vue.js and Vuex which is used to showcase the working of state Management.</p>
                        <div class="project-tech">
                            <span class="tech-tag">HTML</span>
                            <span class="tech-tag">CSS</span>
                            <span class="tech-tag">Vue.js</span>
                            <span class="tech-tag">Vuex</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Skills Section -->
        <section id="skills">
            <div class="container">
                <div class="section-header">
                    <div class="section-tag">// MY TOOLKIT</div>
                    <h2 class="section-title">Skills & Technologies</h2>
                </div>
                <div class="skills-grid">
                    <div class="skill-category fade-in">
                        <h3>Programming Languages</h3>
                        <div class="skill-list">
                            <span class="skill-item">JavaScript</span>
                            <span class="skill-item">TypeScript</span>
                            <span class="skill-item">Node.js</span>
                            <span class="skill-item">Python</span>
                            <span class="skill-item">Go</span>
                            <span class="skill-item">Java</span>
                        </div>
                    </div>

                    <div class="skill-category fade-in">
                        <h3>Frontend Technologies</h3>
                        <div class="skill-list">
                            <span class="skill-item">Vue.js</span>
                            <span class="skill-item">React.js</span>
                            <span class="skill-item">HTML/CSS</span>
                            <span class="skill-item">SCSS</span>
                            <span class="skill-item">Vuex</span>
                            <span class="skill-item">Redux</span>
                            <span class="skill-item">Vuetify</span>
                            <span class="skill-item">Bootstrap</span>
                        </div>
                    </div>

                    <div class="skill-category fade-in">
                        <h3>Backend & Frameworks</h3>
                        <div class="skill-list">
                            <span class="skill-item">Express</span>
                            <span class="skill-item">Nest.js</span>
                            <span class="skill-item">Go Fiber</span>
                            <span class="skill-item">Fast API</span>
                            <span class="skill-item">Flask</span>
                            <span class="skill-item">Angular</span>
                        </div>
                    </div>

                    <div class="skill-category fade-in">
                        <h3>Databases & Cloud</h3>
                        <div class="skill-list">
                            <span class="skill-item">MongoDB</span>
                            <span class="skill-item">PostgreSQL</span>
                            <span class="skill-item">Elasticsearch</span>
                            <span class="skill-item">AWS</span>
                            <span class="skill-item">EC2</span>
                            <span class="skill-item">S3</span>
                            <span class="skill-item">GCP</span>
                        </div>
                    </div>

                    <div class="skill-category fade-in">
                        <h3>Tools & Platforms</h3>
                        <div class="skill-list">
                            <span class="skill-item">Git</span>
                            <span class="skill-item">Docker</span>
                            <span class="skill-item">Kubernetes</span>
                            <span class="skill-item">Jira</span>
                            <span class="skill-item">VS Code</span>
                            <span class="skill-item">Postman</span>
                            <span class="skill-item">Kibana</span>
                        </div>
                    </div>

                    <div class="skill-category fade-in">
                        <h3>Core Concepts</h3>
                        <div class="skill-list">
                            <span class="skill-item">OOP</span>
                            <span class="skill-item">DSA</span>
                            <span class="skill-item">REST APIs</span>
                            <span class="skill-item">MVC</span>
                            <span class="skill-item">Microservices</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Contact Section -->
        <section id="contact">
            <div class="container">
                <div class="section-header">
                    <div class="section-tag">// LET'S CONNECT</div>
                    <h2 class="section-title">Get In Touch</h2>
                </div>
                <div class="contact-content">
                    <p>I'm currently open to new opportunities and collaborations. Whether you have a project in mind or just want to say hi, feel free to reach out!</p>
                    <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; margin-bottom: 2rem;">
                        <button onclick="openContactModal(event)" class="btn-primary">Send an Email</button>
                        <a href="https://drive.google.com/file/d/1VQeAb3tyZq75T4vgaLv9wDXpQ5qfteVu/view?usp=sharing" target="_blank" class="btn-secondary">📄 Download Resume</a>
                    </div>
                    <div class="contact-info">
                        <a href="tel:+918085254144" class="contact-item">📱 +91-8085254144</a>
                        <a href="mailto:sachin.29prasad@gmail.com" class="contact-item">✉️ sachin.29prasad@gmail.com</a>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <!-- Contact Form Modal -->
    <div id="contactModal" class="modal">
        <div class="modal-content">
            <button class="close-modal" onclick="closeContactModal()">&times;</button>
            <h2>Get In Touch.</h2>
            <p>Have an exciting project where we can work together? Or just want to say hi, do send me a message and let's chat.</p>
            <form id="contactForm">
                <div class="form-group">
                    <label for="name">Name:</label>
                    <input type="text" id="name" name="name" required>
                </div>
                <div class="form-group">
                    <label for="email">Email:</label>
                    <input type="email" id="email" name="email" required>
                </div>
                <div class="form-group">
                    <label for="message">Message:</label>
                    <textarea id="message" name="message" required></textarea>
                </div>
                <button type="submit" class="btn-primary" style="width: 100%;">Send Message</button>
            </form>
        </div>
    </div>

    <footer>
        <div class="container">
            <p>© 2026 Sachin Kumar Prasad. Built with passion and code.</p>
        </div>
    </footer>
`

function loadEmailJs(): Promise<void> {
  const w = window as any

  if (w.emailjs?.init) return Promise.resolve()

  const src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js'

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`)
    if (existing && (w.emailjs?.init || existing.dataset.loaded === 'true')) {
      resolve()
      return
    }

    const script = existing ?? document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => {
      script.dataset.loaded = 'true'
      w.emailjs.init('jO3YXlVaSKW0V3MAc')
      resolve()
    }
    script.onerror = () => reject(new Error('Failed to load EmailJS script'))

    if (!existing) document.head.appendChild(script)
  })
}

export default function PortfolioPage() {
  useEffect(() => {
    let cancelled = false

    const onAnchorClick = function (this: HTMLAnchorElement, e: MouseEvent) {
      e.preventDefault()
      const target = document.querySelector(this.getAttribute('href') || '')
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
      }
    }

    const anchors = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'))
    anchors.forEach((a) => a.addEventListener('click', onAnchorClick))

    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px',
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in')
        }
      })
    }, observerOptions)

    document
      .querySelectorAll<HTMLElement>('.experience-card, .project-card, .skill-category')
      .forEach((el) => observer.observe(el))

    const openContactModal = (e?: any) => {
      e?.preventDefault?.()
      const modal = document.getElementById('contactModal')
      if (modal) (modal as HTMLElement).style.display = 'flex'
      document.body.style.overflow = 'hidden'
    }

    const closeContactModal = () => {
      const modal = document.getElementById('contactModal')
      if (modal) (modal as HTMLElement).style.display = 'none'
      document.body.style.overflow = 'auto'

      const form = document.getElementById('contactForm') as HTMLFormElement | null
      form?.reset()
    }

    ;(window as any).openContactModal = openContactModal
    ;(window as any).closeContactModal = closeContactModal

    const prevWindowOnClick = window.onclick
    window.onclick = function (event: MouseEvent) {
      const modal = document.getElementById('contactModal')
      if (modal && event.target === modal) {
        closeContactModal()
      }
    }

    let cleanupFormListener: (() => void) | undefined

    loadEmailJs()
      .then(() => {
        if (cancelled) return

        const form = document.getElementById('contactForm') as HTMLFormElement | null
        const sendButton = form?.querySelector<HTMLButtonElement>('button[type="submit"]') ?? null
        if (!form || !sendButton) return

        const originalButtonText = sendButton.innerHTML

        const handler = (e: Event) => {
          e.preventDefault()

          sendButton.disabled = true
          sendButton.innerHTML = 'Sending...'

          const formAny = form as any
          const formData = {
            from_name: formAny.name.value,
            from_email: formAny.email.value,
            message: formAny.message.value,
          }

          const emailjsObj = (window as any).emailjs
          emailjsObj
            .send('service_kpxk7ih', 'template_wov0i27', formData)
            .then(
              function (response: any) {
                // eslint-disable-next-line no-console
                console.log('SUCCESS!', response.status, response.text)

                sendButton.innerHTML = '✓ Message Sent!'
                sendButton.style.background = 'var(--gradient)'

                setTimeout(() => {
                  closeContactModal()
                  sendButton.disabled = false
                  sendButton.innerHTML = originalButtonText
                  sendButton.style.background = ''
                }, 2000)
              },
              function (error: any) {
                // eslint-disable-next-line no-console
                console.log('FAILED...', error)

                sendButton.innerHTML = '✗ Failed. Try again?'
                sendButton.style.background = '#ff4444'

                setTimeout(() => {
                  sendButton.disabled = false
                  sendButton.innerHTML = originalButtonText
                  sendButton.style.background = ''
                }, 3000)
              },
            )
        }

        form.addEventListener('submit', handler)
        cleanupFormListener = () => form.removeEventListener('submit', handler)
      })
      .catch((err) => {
        if (cancelled) return
        // eslint-disable-next-line no-console
        console.error(err)
      })

    return () => {
      cancelled = true
      anchors.forEach((a) => a.removeEventListener('click', onAnchorClick))
      observer.disconnect()
      window.onclick = prevWindowOnClick
      cleanupFormListener?.()
    }
  }, [])

  return <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />
}

