import { createFileRoute } from "@tanstack/react-router";
import App from "../App";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Beszélgetőkártyák" },
      {
        name: "description",
        content:
          "Beszélgetőkártyák mobilalkalmazás: kérdés- és érzelemkártyás játék, saját paklik, pontgyűjtés és hátterek.",
      },
      { property: "og:title", content: "Beszélgetőkártyák" },
      {
        property: "og:description",
        content:
          "Beszélgetőkártyák mobilalkalmazás: kérdés- és érzelemkártyás játék, saját paklik, pontgyűjtés és hátterek.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <App />;
}
