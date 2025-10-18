import React, { useState, useEffect } from "react";
import { supabase } from '../../utils/supabase'
import Card from "@/components/Card";
import type { CoffeeBean } from "@/types/coffee";
import coffeeIcon from "@/assets/images/icon.png";

export default function Coffee() {
  const [beans, setBeans] = useState<CoffeeBean[]>([])
  const [uploadingId, setUploadingId] = useState<string | number | null>(null)

  const BUCKET = 'coffee-images'; // ensure this bucket exists and is public
  const COLUMNS = 'user_id,id,name,origin,roast_level,process,altitude,harvest_date,roaster,aroma_notes,tasting_notes,image_url,created_at,updated_at';

  useEffect(() => {
    async function getBeans() {
      // Use explicit columns for smaller payloads and better safety
      const { data, error } = await supabase
        .from('coffee_beans')
        .select(COLUMNS);
      if (error) {
        console.error('Supabase error:', error);
        return;
      }
      setBeans((data as CoffeeBean[]) ?? []);
      console.log('coffee_beans:', data);
    }

    getBeans()
  }, [])

  async function handleUpload(b: CoffeeBean, file: File) {
    try {
      const rowKey: string | number | undefined = (b.id as any) ?? undefined;
      if (rowKey !== undefined) setUploadingId(rowKey);

      const ext = file.name.split('.').pop() || 'jpg';
      const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, '_');
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`;
      const folder = b.user_id || 'public';
      const path = `${folder}/${fileName}`;

      const { error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type || `image/${ext}` });
      if (upErr) {
        console.error('Upload error:', upErr);
        return;
      }

      const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
      const imageUrl = pub.publicUrl;

      // Update DB row - prefer id, fallback to (user_id + name)
      let q = supabase.from('coffee_beans').update({ image_url: imageUrl });
      if (b.id !== undefined && b.id !== null) {
        q = q.eq('id', b.id as any);
      } else if (b.user_id && b.name) {
        q = q.eq('user_id', b.user_id).eq('name', b.name);
      } else {
        console.warn('No stable identifier found to update image_url');
        return;
      }

      const { error: updErr } = await q;
      if (updErr) {
        console.error('Update error:', updErr);
        return;
      }

      setBeans((prev) => prev.map((x) => {
        const matchById = (x.id !== undefined && b.id !== undefined) ? x.id === b.id : false;
        const matchByComposite = !b.id && x.user_id === b.user_id && x.name === b.name;
        if (matchById || matchByComposite) return { ...x, image_url: imageUrl };
        return x;
      }));
    } finally {
      setUploadingId(null);
    }
  }

  const renderBean = (b: CoffeeBean, index: number) => {
    const subtitle = [b.roaster, b.origin].filter(Boolean).join(' • ') || undefined;
    const tags = [b.process, b.roast_level, b.altitude].filter(Boolean) as string[];
    const harvested = b.harvest_date ? b.harvest_date : undefined;

    return (
      <Card
        key={String(b.id ?? b.user_id ?? b.name ?? index)}
        title={b.name || 'Coffee Bean'}
        subtitle={subtitle}
        imageUrl={b.image_url || coffeeIcon}
        data={b}
        renderContent={() => (
          <div>
            {tags.length > 0 ? (
              <div style={{ marginBottom: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {tags.map((t) => (
                  <span key={t} style={{
                    fontSize: 12,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: '#f3f4f6',
                    border: '1px solid #e5e7eb',
                  }}>{t}</span>
                ))}
              </div>
            ) : null}

            {harvested ? <p style={{ margin: '4px 0' }}>Harvested: {harvested}</p> : null}

            {b.aroma_notes ? (
              <p style={{ marginTop: 8 }}><strong>Aroma:</strong> {b.aroma_notes}</p>
            ) : null}
            {b.tasting_notes ? (
              <p style={{ marginTop: 4 }}><strong>Tasting:</strong> {b.tasting_notes}</p>
            ) : null}

            <div style={{ marginTop: 10 }}>
              <label style={{ fontSize: 12, color: '#555', display: 'block', marginBottom: 4 }}>
                Upload image (png/jpg)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(b, file);
                  e.currentTarget.value = '';
                }}
                disabled={uploadingId !== null}
              />
              {uploadingId !== null && (b.id === uploadingId) ? (
                <span style={{ marginLeft: 8, fontSize: 12, color: '#666' }}>Uploading…</span>
              ) : null}
            </div>
          </div>
        )}
      />
    );
  };

  return <div>{beans.map((b, i) => renderBean(b, i))}</div>
}
