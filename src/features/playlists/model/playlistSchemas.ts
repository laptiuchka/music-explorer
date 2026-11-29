import { z } from 'zod';

export const playlistFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Playlist name must be at least 2 characters')
    .max(40, 'Playlist name must be at most 40 characters'),
  description: z
    .string()
    .trim()
    .max(140, 'Description must be at most 140 characters')
    .optional()
    .or(z.literal('')),
});

export type PlaylistFormValues = z.infer<typeof playlistFormSchema>;

export const addTrackToPlaylistSchema = z.object({
  playlistId: z.string().min(1, 'Please select a playlist'),
});

export type AddTrackToPlaylistValues = z.infer<typeof addTrackToPlaylistSchema>;