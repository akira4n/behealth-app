const STORIES = [
  {
    quote:
      '"Tiap 20 menit diingetin istirahat mata, terus Story pencapaiannya seru buat dibagiin pas selesai nugas."',
    initials: "RK",
    avatarClass: "av-emerald",
    name: "Raka",
    role: "Mahasiswa, 21 th",
  },
  {
    quote:
      '"Nggak maksa sempurna. Pas kerjaan numpuk, cukup selesaiin 2 kebiasaan saja progresku tetap aman."',
    initials: "ND",
    avatarClass: "av-violet",
    name: "Nadia",
    role: "Desainer, 24 th",
  },
  {
    quote:
      '"Mulainya cepat banget, cuma 15 detik. Peregangan 5 menit di kursi ampuh ngurangin pegal."',
    initials: "BM",
    avatarClass: "av-amber",
    name: "Bima",
    role: "Pekerja Remote, 26 th",
  },
] as const;

export function StoriesSection() {
  return (
    <section id="cerita" className="section section-surface">
      <div className="wrap">
        <div className="section-head-center">
          <h2>Lebih ringan dijalani setiap hari</h2>
          <p>Cerita singkat mereka yang mulai menjaga ritme harian.</p>
        </div>

        <div className="stories-grid">
          {STORIES.map((story) => (
            <article key={story.name} className="tactile-card story-card">
              <div className="story-quote">{story.quote}</div>
              <div className="story-author">
                <span className={`avatar ${story.avatarClass}`}>
                  {story.initials}
                </span>
                <div>
                  <strong>{story.name}</strong>
                  <span>{story.role}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
