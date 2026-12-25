CREATE TABLE IF NOT EXISTS answers (
  room TEXT NOT NULL,
  author TEXT NOT NULL,
  question INTEGER NOT NULL,
  name TEXT NOT NULL,
  answer TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (room, author, question)
);
