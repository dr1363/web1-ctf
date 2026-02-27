import React from 'react';
import { Lock, Unlock } from 'lucide-react';
import './VaultDoor.css';

export default function VaultDoor({ status, spinning = false }) {
    const isUnlocked = status === 'unlocked';
    const isLocked = status === 'locked';
    const isLoading = status === 'loading';

    return (
        <div className={`vault-door ${isUnlocked ? 'unlocked-door' : isLocked ? 'locked-door' : 'loading-door'}`}>
            <div className={`door-wheel ${spinning || isLoading ? 'spinning' : ''}`}>
                {[...Array(8)].map((_, i) => (
                    <div
                        key={i}
                        className="wheel-spoke"
                        style={{ transform: `rotate(${i * 45}deg)` }}
                    />
                ))}
                <div className={`wheel-hub ${isUnlocked ? 'unlocked' : 'locked'}`}>
                    {isUnlocked ? <Unlock size={28} /> : <Lock size={28} />}
                </div>
            </div>

            {isUnlocked && <div className="vault-glow-ring" />}

            {isLocked && (
                <div className="door-bolts">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="bolt locked-bolt" />
                    ))}
                </div>
            )}
        </div>
    );
}
