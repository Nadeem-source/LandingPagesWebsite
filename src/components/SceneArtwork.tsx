import type { SceneArtworkId } from '../types/index.ts';

interface SceneArtworkProps {
  sceneId: SceneArtworkId;
  primaryColor: string;
  accentColor: string;
  title?: string;
  className?: string;
}

/**
 * Clean, bespoke domain-authentic vector illustrations for non-human landing page slots.
 * Strictly zero external URLs and zero female depictions.
 */
export function SceneArtwork({ sceneId, primaryColor, accentColor, title = 'Preview', className = 'w-full h-full' }: SceneArtworkProps) {
  switch (sceneId) {
    case 'architecture':
      return (
        <svg viewBox="0 0 640 420" className={className} role="img" aria-label={`${title} architectural elevation`}>
          <rect width="640" height="420" fill="#0F172A" />
          <rect x="0" y="0" width="640" height="220" fill="#1E293B" opacity="0.55" />
          <line x1="0" y1="220" x2="640" y2="220" stroke="#334155" strokeWidth="1" />
          <rect x="58" y="138" width="290" height="218" fill="#1E293B" stroke="#334155" strokeWidth="1.5" />
          <rect x="318" y="74" width="262" height="282" fill="#334155" stroke="#475569" strokeWidth="1.5" />
          <rect x="86" y="170" width="110" height="136" fill="#F8FAFC" />
          <line x1="141" y1="170" x2="141" y2="306" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="214" y="170" width="84" height="136" fill={accentColor} opacity="0.86" />
          <rect x="352" y="110" width="194" height="96" fill="#E2E8F0" />
          <line x1="416" y1="110" x2="416" y2="206" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="482" y1="110" x2="482" y2="206" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="352" y="232" width="88" height="124" fill={primaryColor} />
          <rect x="456" y="232" width="90" height="84" fill="#F8FAFC" opacity="0.92" />
          <rect x="36" y="356" width="568" height="14" fill="#CBD5E1" />
        </svg>
      );

    case 'mobile':
      return (
        <svg viewBox="0 0 640 420" className={className} role="img" aria-label={`${title} mobile application preview`}>
          <rect width="640" height="420" fill="#0B1220" />
          <rect x="70" y="118" width="160" height="110" rx="10" fill="#162238" stroke="#22324F" />
          <rect x="88" y="142" width="70" height="8" rx="3" fill="#94A3B8" />
          <rect x="88" y="162" width="110" height="16" rx="4" fill="#FFFFFF" />
          <rect x="88" y="190" width="84" height="10" rx="3" fill={accentColor} />
          <rect x="410" y="182" width="160" height="116" rx="10" fill="#162238" stroke="#22324F" />
          <rect x="428" y="206" width="64" height="8" rx="3" fill="#94A3B8" />
          <rect x="428" y="226" width="120" height="12" rx="3" fill="#E2E8F0" />
          <rect x="428" y="248" width="96" height="12" rx="3" fill="#475569" />
          <rect x="428" y="270" width="72" height="10" rx="3" fill={accentColor} />
          <rect x="208" y="28" width="224" height="364" rx="30" fill="#162238" stroke="#475569" strokeWidth="2" />
          <rect x="292" y="42" width="56" height="6" rx="3" fill="#334155" />
          <rect x="224" y="60" width="192" height="304" rx="16" fill="#FFFFFF" />
          <rect x="242" y="84" width="88" height="12" rx="3" fill={primaryColor} />
          <rect x="242" y="110" width="156" height="78" rx="10" fill={accentColor} />
          <rect x="258" y="130" width="76" height="8" rx="3" fill="#FFFFFF" opacity="0.85" />
          <rect x="258" y="148" width="112" height="20" rx="4" fill="#FFFFFF" />
          <rect x="242" y="206" width="156" height="40" rx="8" fill="#F1F5F9" />
          <rect x="256" y="220" width="86" height="10" rx="3" fill="#334155" />
          <rect x="242" y="256" width="156" height="40" rx="8" fill="#F1F5F9" />
          <rect x="256" y="270" width="102" height="10" rx="3" fill="#334155" />
          <rect x="242" y="310" width="156" height="36" rx="8" fill={primaryColor} />
          <rect x="288" y="324" width="64" height="8" rx="3" fill="#FFFFFF" />
        </svg>
      );

    case 'hardware':
      return (
        <svg viewBox="0 0 640 420" className={className} role="img" aria-label={`${title} industrial hardware preview`}>
          <rect width="640" height="420" fill="#090D16" />
          <rect x="112" y="80" width="416" height="260" rx="20" fill="#161E2E" stroke="#334155" strokeWidth="2" />
          <rect x="130" y="98" width="380" height="224" rx="12" fill="#0F172A" />
          <circle cx="246" cy="210" r="82" fill="#1E293B" stroke="#475569" strokeWidth="3" />
          <circle cx="246" cy="210" r="56" fill="#0B1220" stroke="#334155" strokeWidth="2" />
          <circle cx="246" cy="210" r="22" fill={accentColor} />
          <rect x="364" y="132" width="118" height="68" rx="8" fill="#070D19" stroke="#334155" />
          <rect x="382" y="150" width="80" height="10" rx="3" fill="#F8FAFC" />
          <rect x="382" y="170" width="52" height="8" rx="3" fill={accentColor} />
          <rect x="364" y="220" width="118" height="16" rx="4" fill="#1E293B" />
          <rect x="364" y="220" width="82" height="16" rx="4" fill={accentColor} opacity="0.85" />
          <rect x="364" y="248" width="118" height="14" rx="4" fill="#1E293B" />
          <rect x="364" y="272" width="84" height="14" rx="4" fill="#1E293B" />
        </svg>
      );

    case 'culinary':
      return (
        <svg viewBox="0 0 640 420" className={className} role="img" aria-label={`${title} dining room showcase`}>
          <rect width="640" height="420" fill="#1C1917" />
          <rect x="44" y="44" width="552" height="332" fill="#292524" stroke="#44403C" strokeWidth="1.5" />
          <circle cx="240" cy="210" r="118" fill="#1C1917" stroke="#57534E" strokeWidth="2" />
          <circle cx="240" cy="210" r="88" fill="#F5F5F4" />
          <circle cx="240" cy="210" r="46" fill={accentColor} opacity="0.26" />
          <rect x="206" y="200" width="68" height="6" rx="3" fill="#1C1917" />
          <rect x="218" y="214" width="44" height="5" rx="2.5" fill={accentColor} />
          <rect x="392" y="108" width="160" height="204" fill="#FAFAF9" />
          <rect x="416" y="136" width="88" height="10" rx="2" fill="#1C1917" />
          <line x1="416" y1="160" x2="528" y2="160" stroke="#D6D3D1" />
          <rect x="416" y="178" width="102" height="7" rx="2" fill="#57534E" />
          <rect x="416" y="196" width="76" height="6" rx="2" fill="#A8A29E" />
          <rect x="416" y="220" width="108" height="7" rx="2" fill="#57534E" />
          <rect x="416" y="238" width="68" height="6" rx="2" fill="#A8A29E" />
          <rect x="416" y="266" width="92" height="22" rx="3" fill={accentColor} />
        </svg>
      );

    case 'academy':
      return (
        <svg viewBox="0 0 640 420" className={className} role="img" aria-label={`${title} curriculum overview`}>
          <rect width="640" height="420" fill="#F8FAFC" />
          <rect x="42" y="42" width="556" height="336" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="42" y="42" width="556" height="58" rx="12" fill={primaryColor} />
          <rect x="72" y="64" width="146" height="14" rx="4" fill="#FFFFFF" />
          <rect x="478" y="62" width="90" height="18" rx="4" fill={accentColor} />
          <rect x="72" y="128" width="230" height="118" rx="8" fill="#0F172A" />
          <polygon points="174,166 174,208 210,187" fill="#FFFFFF" />
          <rect x="72" y="268" width="230" height="14" rx="4" fill="#0F172A" />
          <rect x="72" y="294" width="180" height="10" rx="3" fill="#64748B" />
          <rect x="72" y="322" width="230" height="12" rx="6" fill="#E2E8F0" />
          <rect x="72" y="322" width="154" height="12" rx="6" fill={accentColor} />
          <rect x="332" y="128" width="236" height="44" rx="6" fill="#F1F5F9" stroke="#CBD5E1" />
          <rect x="350" y="144" width="142" height="12" rx="3" fill="#0F172A" />
          <rect x="332" y="186" width="236" height="44" rx="6" fill="#F1F5F9" stroke={accentColor} strokeWidth="1.5" />
          <rect x="350" y="202" width="166" height="12" rx="3" fill={primaryColor} />
          <rect x="332" y="244" width="236" height="44" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="350" y="260" width="128" height="12" rx="3" fill="#475569" />
          <rect x="332" y="302" width="236" height="44" rx="6" fill="#F8FAFC" stroke="#E2E8F0" />
          <rect x="350" y="318" width="152" height="12" rx="3" fill="#475569" />
        </svg>
      );

    case 'commerce':
      return (
        <svg viewBox="0 0 640 420" className={className} role="img" aria-label={`${title} storefront catalog`}>
          <rect width="640" height="420" fill="#F5F5F4" />
          <rect x="44" y="44" width="268" height="332" rx="8" fill="#1C1917" />
          <rect x="86" y="108" width="184" height="156" rx="10" fill={accentColor} opacity="0.88" />
          <rect x="132" y="88" width="92" height="28" rx="14" fill="none" stroke="#F5F5F4" strokeWidth="6" />
          <rect x="86" y="294" width="122" height="12" rx="3" fill="#FFFFFF" />
          <rect x="86" y="318" width="76" height="10" rx="3" fill="#D6D3D1" />
          <rect x="336" y="44" width="260" height="154" rx="8" fill="#FFFFFF" stroke="#D6D3D1" />
          <rect x="364" y="74" width="120" height="14" rx="3" fill="#1C1917" />
          <rect x="364" y="102" width="194" height="10" rx="3" fill="#78716C" />
          <rect x="364" y="122" width="160" height="10" rx="3" fill="#A8A29E" />
          <rect x="364" y="150" width="110" height="26" rx="4" fill={accentColor} />
          <rect x="336" y="222" width="120" height="154" rx="8" fill="#FFFFFF" stroke="#D6D3D1" />
          <rect x="356" y="244" width="80" height="72" rx="6" fill="#E7E5E4" />
          <rect x="356" y="330" width="60" height="10" rx="2" fill="#1C1917" />
          <rect x="476" y="222" width="120" height="154" rx="8" fill="#FFFFFF" stroke="#D6D3D1" />
          <rect x="496" y="244" width="80" height="72" rx="6" fill="#E7E5E4" />
          <rect x="496" y="330" width="68" height="10" rx="2" fill="#1C1917" />
        </svg>
      );

    case 'conference':
      return (
        <svg viewBox="0 0 640 420" className={className} role="img" aria-label={`${title} summit pass and schedule`}>
          <rect width="640" height="420" fill="#0B1220" />
          <rect x="44" y="48" width="332" height="324" rx="12" fill="#162238" stroke="#22324F" strokeWidth="1.5" />
          <rect x="76" y="84" width="94" height="10" rx="3" fill={accentColor} />
          <rect x="76" y="114" width="248" height="24" rx="4" fill="#FFFFFF" />
          <rect x="76" y="150" width="204" height="24" rx="4" fill="#E2E8F0" />
          <line x1="76" y1="206" x2="344" y2="206" stroke="#334155" />
          <rect x="76" y="232" width="120" height="10" rx="3" fill="#94A3B8" />
          <rect x="76" y="254" width="188" height="12" rx="3" fill="#F8FAFC" />
          <rect x="76" y="302" width="146" height="36" rx="6" fill={accentColor} />
          <rect x="404" y="48" width="192" height="150" rx="12" fill="#10192B" stroke="#334155" />
          <rect x="430" y="80" width="60" height="10" rx="3" fill={accentColor} />
          <rect x="430" y="106" width="136" height="14" rx="3" fill="#FFFFFF" />
          <rect x="430" y="132" width="110" height="10" rx="3" fill="#94A3B8" />
          <rect x="404" y="222" width="192" height="150" rx="12" fill="#10192B" stroke="#334155" />
          <rect x="430" y="254" width="60" height="10" rx="3" fill={accentColor} />
          <rect x="430" y="280" width="136" height="14" rx="3" fill="#FFFFFF" />
          <rect x="430" y="306" width="96" height="10" rx="3" fill="#94A3B8" />
        </svg>
      );

    case 'countdown':
      return (
        <svg viewBox="0 0 640 420" className={className} role="img" aria-label={`${title} release schedule grid`}>
          <rect width="640" height="420" fill="#070D19" />
          <rect x="48" y="64" width="544" height="292" rx="14" fill="#0F172A" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="88" y="108" width="104" height="118" rx="10" fill="#162238" stroke="#22324F" />
          <rect x="112" y="144" width="56" height="28" rx="4" fill="#FFFFFF" />
          <rect x="118" y="186" width="44" height="8" rx="2" fill="#94A3B8" />
          <rect x="210" y="108" width="104" height="118" rx="10" fill="#162238" stroke="#22324F" />
          <rect x="234" y="144" width="56" height="28" rx="4" fill="#FFFFFF" />
          <rect x="240" y="186" width="44" height="8" rx="2" fill="#94A3B8" />
          <rect x="332" y="108" width="104" height="118" rx="10" fill="#162238" stroke="#22324F" />
          <rect x="356" y="144" width="56" height="28" rx="4" fill="#FFFFFF" />
          <rect x="362" y="186" width="44" height="8" rx="2" fill="#94A3B8" />
          <rect x="454" y="108" width="104" height="118" rx="10" fill={accentColor} />
          <rect x="478" y="144" width="56" height="28" rx="4" fill="#FFFFFF" />
          <rect x="484" y="186" width="44" height="8" rx="2" fill="#E2E8F0" />
          <rect x="88" y="266" width="332" height="44" rx="8" fill="#162238" stroke="#334155" />
          <rect x="436" y="266" width="122" height="44" rx="8" fill={accentColor} />
        </svg>
      );

    case 'saas':
    default:
      return (
        <svg viewBox="0 0 640 420" className={className} role="img" aria-label={`${title} workspace preview`}>
          <rect width="640" height="420" fill="#0B1220" />
          <rect x="28" y="28" width="584" height="364" rx="12" fill="#10192B" stroke="#22324F" strokeWidth="1.5" />
          <rect x="28" y="28" width="144" height="364" rx="12" fill="#162238" />
          <rect x="50" y="56" width="84" height="12" rx="3" fill="#FFFFFF" />
          <rect x="50" y="96" width="100" height="26" rx="6" fill={accentColor} />
          <rect x="50" y="136" width="84" height="12" rx="3" fill="#334155" />
          <rect x="50" y="162" width="92" height="12" rx="3" fill="#334155" />
          <rect x="50" y="188" width="74" height="12" rx="3" fill="#334155" />
          <rect x="50" y="214" width="88" height="12" rx="3" fill="#334155" />
          <rect x="200" y="56" width="190" height="16" rx="4" fill="#F8FAFC" />
          <rect x="498" y="52" width="84" height="24" rx="6" fill={accentColor} />
          <rect x="200" y="96" width="118" height="78" rx="8" fill="#162238" stroke="#22324F" />
          <rect x="332" y="96" width="118" height="78" rx="8" fill="#162238" stroke="#22324F" />
          <rect x="464" y="96" width="118" height="78" rx="8" fill="#162238" stroke="#22324F" />
          <rect x="218" y="116" width="54" height="8" rx="2" fill="#94A3B8" />
          <rect x="218" y="138" width="76" height="18" rx="3" fill="#FFFFFF" />
          <rect x="350" y="116" width="58" height="8" rx="2" fill="#94A3B8" />
          <rect x="350" y="138" width="72" height="18" rx="3" fill="#FFFFFF" />
          <rect x="482" y="116" width="54" height="8" rx="2" fill="#94A3B8" />
          <rect x="482" y="138" width="76" height="18" rx="3" fill={accentColor} />
          <rect x="200" y="194" width="382" height="170" rx="10" fill="#162238" stroke="#22324F" />
          <rect x="228" y="298" width="34" height="44" rx="4" fill="#334155" />
          <rect x="278" y="270" width="34" height="72" rx="4" fill="#334155" />
          <rect x="328" y="282" width="34" height="60" rx="4" fill={accentColor} opacity="0.72" />
          <rect x="378" y="246" width="34" height="96" rx="4" fill={accentColor} />
          <rect x="428" y="262" width="34" height="80" rx="4" fill="#334155" />
          <rect x="478" y="226" width="34" height="116" rx="4" fill={accentColor} />
          <rect x="528" y="248" width="34" height="94" rx="4" fill="#475569" />
        </svg>
      );
  }
}
