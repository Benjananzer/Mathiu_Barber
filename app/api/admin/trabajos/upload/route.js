import { NextResponse } from 'next/server';
import { handleUpload } from '@vercel/blob/client';
import { getUsuario } from '@/lib/auth';

// Entrega el permiso para subir un archivo directo a Vercel Blob. Solo el administrador.
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  try {
    const json = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async () => {
        const admin = await getUsuario();
        if (admin?.role !== 'admin') throw new Error('No autorizado');
        return {
          allowedContentTypes: ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm'],
          maximumSizeInBytes: 100 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(json);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
