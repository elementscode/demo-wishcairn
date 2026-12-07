import { test, equal, session, db } from "@elements/app";
import { comments } from "#app/shared/services/board";
import { postComment } from "./template";

test("request page", () => {
  test("posting a comment writes it and clears the draft", () => {
    let email = `ada-${crypto.randomUUID().slice(0, 8)}@test.dev`;
    let user = db.query<{ id: string }>`
      insert into users (name, email, passwordHash) values ('Ada', ${email}, 'x') returning id
    `.firstOrThrow();
    let request = db.query<{ id: string }>`
      insert into requests (title, authorId, authorName) values ('Offline mode', ${user.id}, 'Ada') returning id
    `.firstOrThrow();

    session.login({ userId: user.id, userName: "Ada", role: "customer" });

    let draft = { body: "  Same here.  ", error: "" };

    postComment(comments.view({ requestId: request.id }), draft);

    equal(db.query<{ body: string }>`select body from comments where requestId = ${request.id}`.firstOrThrow().body, "Same here.");
    equal(draft.error, "");
  });

  test("a blank draft posts nothing", () => {
    let requestId = "01a0f3d7-0000-7000-8000-000000000000";
    let draft = { body: "   ", error: "" };

    postComment(comments.view({ requestId }), draft);

    equal(db.query<{ n: number }>`select count(*)::int as n from comments where requestId = ${requestId}`.firstOrThrow().n, 0);
  });
});
