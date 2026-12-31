import { defineQuery } from "next-sanity";

export const PERSONAL_QUERY = defineQuery(/* groq */ `
  *[_id == "personal"][0]{
    name,
    headline,
    description,
    roles[]{
      _key,
      title,
      description
    },
    "cvFileUrl": cvFile.asset->url,
    "cvFileName": cvFile.asset->originalFilename,
    education[]{
      _key,
      degree,
      institution,
      period,
      description
    }
  }
`);

export const CONTACT_QUERY = defineQuery(/* groq */ `
  *[_id == "contact"][0]{
    description,
    email,
    socials[]{
      _key,
      platform,
      handle,
      url
    }
  }
`);

export const PROJECTS_QUERY = defineQuery(/* groq */ `
  *[_type == "project"] | order(order asc, _createdAt desc){
    _id,
    number,
    name,
    featured,
    category,
    year,
    location,
    description,
    roles,
    team,
    client{
      name,
      url
    },
    recognitions,
    url,
    medias[]{
      _key,
      title,
      caption,
      "imageUrl": image.asset->url,
      "imageAlt": image.alt
    }
  }
`);
