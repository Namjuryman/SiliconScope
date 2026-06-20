const fs = require('node:fs')
const path = require('node:path')
const Database = require('better-sqlite3')

const repoRoot = path.resolve(__dirname, '..')
const sourceDb = process.argv[2] || path.resolve(repoRoot, '..', 'siliconscope-v2', 'ic_database', 'ic_papers.sqlite')
const targetDb = process.argv[3] || path.resolve(repoRoot, 'ic_database', 'ic_papers.sqlite')

const demoVenues = [
  'ISSCC',
  'JSSC',
  'VLSI Symposium',
  'CICC',
  'ASSCC',
  'ESSCIRC',
  'IEDM',
  'DAC',
  'ICCAD',
  'TCAD',
  'DATE',
  'TCAS-I',
  'TCAS-II',
  'TVLSI',
  'ISCAS',
  'Nature',
  'Nat. Electronics',
  'IEEE T-MTT',
]

async function main() {
  fs.mkdirSync(path.dirname(targetDb), { recursive: true })
  fs.rmSync(targetDb, { force: true })

  const source = new Database(sourceDb, { readonly: true })
  await source.backup(targetDb)
  source.close()

  const db = new Database(targetDb)
  db.pragma('journal_mode = DELETE')
  db.pragma('foreign_keys = OFF')

  db.exec(`
    CREATE TEMP TABLE demo_ids AS
    WITH ranked_by_venue AS (
      SELECT
        id,
        ROW_NUMBER() OVER (
          PARTITION BY venue
          ORDER BY year DESC, quality_score DESC, citation_count DESC
        ) AS rn
      FROM papers
      WHERE COALESCE(venue_rank, '') != 'Hidden'
        AND venue IN (${demoVenues.map((venue) => `'${venue.replace(/'/g, "''")}'`).join(',')})
    ),
    balanced AS (
      SELECT id FROM ranked_by_venue WHERE rn <= 80
      UNION
      SELECT id
      FROM (
        SELECT id
        FROM papers
        WHERE COALESCE(venue_rank, '') != 'Hidden'
          AND year >= 2024
        ORDER BY
          CASE venue_rank
            WHEN 'SSS' THEN 0
            WHEN 'SS+' THEN 1
            WHEN 'S+' THEN 2
            WHEN 'S' THEN 3
            WHEN 'A+' THEN 4
            WHEN 'A' THEN 5
            ELSE 9
          END,
          year DESC,
          quality_score DESC
        LIMIT 500
      )
    )
    SELECT id FROM balanced LIMIT 1500;

    DELETE FROM favorites WHERE paper_id NOT IN (SELECT id FROM demo_ids);
    DELETE FROM reading_status WHERE paper_id NOT IN (SELECT id FROM demo_ids);
    DELETE FROM notes WHERE paper_id NOT IN (SELECT id FROM demo_ids);
    DELETE FROM paper_tags WHERE paper_id NOT IN (SELECT id FROM demo_ids);
    DELETE FROM paper_comments WHERE paper_id NOT IN (SELECT id FROM demo_ids);
    DELETE FROM papers WHERE id NOT IN (SELECT id FROM demo_ids);

    DELETE FROM papers_fts;
    INSERT INTO papers_fts(rowid, title, authors, abstract, venue, domain, doi)
    SELECT id, title, authors, abstract, venue, domain, doi FROM papers;

    DELETE FROM users;
    DELETE FROM content_reports;
    DELETE FROM moderation_logs;
    DELETE FROM mentor_reviews;
    DELETE FROM import_log;
    DROP TABLE IF EXISTS computed_snapshots;
    VACUUM;
  `)

  const papers = db.prepare('SELECT COUNT(*) AS n FROM papers').get().n
  const venues = db.prepare('SELECT COUNT(DISTINCT venue) AS n FROM papers').get().n
  const minYear = db.prepare('SELECT MIN(year) AS y FROM papers').get().y
  const maxYear = db.prepare('SELECT MAX(year) AS y FROM papers').get().y
  db.close()

  const summary = {
    demo: true,
    papers,
    venues,
    yearRange: [minYear, maxYear],
    generatedAt: new Date().toISOString(),
    note: 'Public demo metadata sample only. No PDFs, private notes, users, or full production corpus are included.',
  }

  fs.writeFileSync(path.resolve(repoRoot, 'ic_database', 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`)
  fs.mkdirSync(path.resolve(repoRoot, 'ic_database', 'pdfs'), { recursive: true })
  fs.mkdirSync(path.resolve(repoRoot, 'ic_database', 'pdf_inbox'), { recursive: true })
  fs.writeFileSync(path.resolve(repoRoot, 'ic_database', 'pdfs', '.gitkeep'), '')
  fs.writeFileSync(path.resolve(repoRoot, 'ic_database', 'pdf_inbox', '.gitkeep'), '')

  console.log(summary)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
