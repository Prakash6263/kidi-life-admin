import { useState } from 'react';
import { Award, CreditCard, Plus, Gamepad2, Receipt } from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import LanguageSelect from '../components/LanguageSelect';

export default function RewardsPage({
  rewards = [],
  subscriptions = [],
  transactions = [],
  modules = [],
  onToggleReward,
  onAddReward,
  onAddSubscription,
  onToggleSubscription,
}) {
  const [showSubForm, setShowSubForm] = useState(false);
  const [subLang, setSubLang] = useState('en');
  const [newSub, setNewSub] = useState({
    price: '',
    maxChildren: 1,
    accessType: 'selected',
    includedGames: [],
    translations: { en: '' },
  });

  const [showRewardForm, setShowRewardForm] = useState(false);
  const [rewardLang, setRewardLang] = useState('en');
  const [newReward, setNewReward] = useState({
    translations: { en: { name: '', criteria: '' } },
  });

  const toggleGameInPlan = (title) => {
    setNewSub((prev) => {
      const exists = prev.includedGames.includes(title);
      return {
        ...prev,
        includedGames: exists
          ? prev.includedGames.filter((g) => g !== title)
          : [...prev.includedGames, title],
      };
    });
  };

  const handleCreateSub = (e) => {
    e.preventDefault();
    const defaultPlan = newSub.translations.en?.trim() || Object.values(newSub.translations).find((v) => v?.trim()) || '';
    if (!defaultPlan || !newSub.price.trim()) return;
    if (newSub.accessType === 'selected' && newSub.includedGames.length === 0) return;
    onAddSubscription({
      ...newSub,
      plan: defaultPlan,
    });
    setNewSub({
      price: '',
      maxChildren: 1,
      accessType: 'selected',
      includedGames: [],
      translations: { en: '' },
    });
    setSubLang('en');
    setShowSubForm(false);
  };

  const handleCreateReward = (e) => {
    e.preventDefault();
    const enData = newReward.translations.en || {};
    const name = enData.name?.trim() || Object.values(newReward.translations).find((t) => t?.name?.trim())?.name || '';
    const criteria = enData.criteria?.trim() || Object.values(newReward.translations).find((t) => t?.criteria?.trim())?.criteria || '';
    if (!name || !criteria) return;
    onAddReward({
      name,
      criteria,
      translations: newReward.translations,
    });
    setNewReward({ translations: { en: { name: '', criteria: '' } } });
    setRewardLang('en');
    setShowRewardForm(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CreditCard size={20} color="#4cbca6" />
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700 }}>Game-Based Subscription Plans</h2>
              <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
                Create single-game, multi-game bundle, or all-games subscription plans.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-teal"
            onClick={() => setShowSubForm(!showSubForm)}
          >
            <Plus size={16} />
            <span>{showSubForm ? 'Close Form' : 'Create Subscription Plan'}</span>
          </button>
        </div>

        {showSubForm && (
          <form
            onSubmit={handleCreateSub}
            style={{
              background: 'var(--color-bg)',
              padding: 18,
              borderRadius: '14px',
              marginBottom: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <LanguageSelect
              label="Plan Name Language"
              value={subLang}
              onChange={setSubLang}
              isFilled={(id) => Boolean(newSub.translations[id]?.trim())}
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                gap: 12,
              }}
            >
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  Plan Name ({LANGUAGES.find((l) => l.id === subLang)?.subLabel})
                </label>
                <input
                  className="input"
                  required={subLang === 'en'}
                  placeholder={`e.g. Emotion Maze Pass (${subLang})`}
                  value={newSub.translations[subLang] || ''}
                  onChange={(e) =>
                    setNewSub((prev) => ({
                      ...prev,
                      translations: { ...prev.translations, [subLang]: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  Price
                </label>
                <input
                  className="input"
                  required
                  placeholder="e.g. $4.99/mo"
                  value={newSub.price}
                  onChange={(e) => setNewSub({ ...newSub, price: e.target.value })}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  Max Child Profiles
                </label>
                <input
                  className="input"
                  type="number"
                  min={1}
                  required
                  value={newSub.maxChildren}
                  onChange={(e) => setNewSub({ ...newSub, maxChildren: e.target.value })}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  Game Access Scope
                </label>
                <select
                  className="input"
                  value={newSub.accessType}
                  onChange={(e) => setNewSub({ ...newSub, accessType: e.target.value })}
                >
                  <option value="selected">Specific Game(s) Only</option>
                  <option value="all">All Games Included</option>
                </select>
              </div>
            </div>

            {newSub.accessType === 'selected' && (
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 8 }}>
                  Select Game(s) Included in This Plan ({newSub.includedGames.length} selected)
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {modules.map((mod) => {
                    const checked = newSub.includedGames.includes(mod.title);
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => toggleGameInPlan(mod.title)}
                        className={`btn ${checked ? 'btn-primary' : 'btn-outline'}`}
                        style={{ padding: '6px 12px', fontSize: 12.5, borderRadius: '999px' }}
                      >
                        <Gamepad2 size={13} />
                        <span>{mod.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={newSub.accessType === 'selected' && newSub.includedGames.length === 0}
              >
                Create Plan
              </button>
            </div>
          </form>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Plan Name</th>
                <th>Price</th>
                <th>Max Children</th>
                <th>Included Games</th>
                <th>Subscribers</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((sub) => (
                <tr key={sub.id}>
                  <td style={{ fontWeight: 600 }}>{sub.plan}</td>
                  <td style={{ fontWeight: 700, color: 'var(--color-navy-950)' }}>{sub.price}</td>
                  <td>{sub.maxChildren}</td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {sub.accessType === 'selected' && (sub.includedGames || []).length > 0 ? (
                        (sub.includedGames || []).map((game) => (
                          <span key={game} className="badge badge-purple">
                            {game}
                          </span>
                        ))
                      ) : (
                        <span className="badge badge-teal">All {modules.length} Games Included</span>
                      )}
                    </div>
                  </td>
                  <td>{sub.subscribers}</td>
                  <td>
                    <span className={`badge ${sub.status === 'Active' ? 'badge-green' : 'badge-neutral'}`}>
                      {sub.status}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '6px 12px', fontSize: 12.5 }}
                      onClick={() => onToggleSubscription(sub.id)}
                    >
                      {sub.status === 'Active' ? 'Pause' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Award size={20} color="#6d61f2" />
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>Milestone Rewards</h2>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowRewardForm(!showRewardForm)}
          >
            <Plus size={16} />
            <span>{showRewardForm ? 'Close Form' : 'Create Reward Badge'}</span>
          </button>
        </div>

        {showRewardForm && (
          <form
            onSubmit={handleCreateReward}
            style={{
              background: 'var(--color-bg)',
              padding: 16,
              borderRadius: '14px',
              marginBottom: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <LanguageSelect
              label="Reward Language"
              value={rewardLang}
              onChange={setRewardLang}
              isFilled={(id) => {
                const entry = newReward.translations[id];
                return Boolean(entry?.name?.trim() && entry?.criteria?.trim());
              }}
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 12,
                alignItems: 'end',
              }}
            >
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  Badge Name ({LANGUAGES.find((l) => l.id === rewardLang)?.subLabel})
                </label>
                <input
                  className="input"
                  required={rewardLang === 'en'}
                  placeholder={`e.g. Color Wizard (${rewardLang})`}
                  value={newReward.translations[rewardLang]?.name || ''}
                  onChange={(e) =>
                    setNewReward((prev) => ({
                      ...prev,
                      translations: {
                        ...prev.translations,
                        [rewardLang]: {
                          ...(prev.translations[rewardLang] || { name: '', criteria: '' }),
                          name: e.target.value,
                        },
                      },
                    }))
                  }
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                  Unlock Criteria ({LANGUAGES.find((l) => l.id === rewardLang)?.subLabel})
                </label>
                <input
                  className="input"
                  required={rewardLang === 'en'}
                  placeholder={`e.g. Complete 10 levels (${rewardLang})`}
                  value={newReward.translations[rewardLang]?.criteria || ''}
                  onChange={(e) =>
                    setNewReward((prev) => ({
                      ...prev,
                      translations: {
                        ...prev.translations,
                        [rewardLang]: {
                          ...(prev.translations[rewardLang] || { name: '', criteria: '' }),
                          criteria: e.target.value,
                        },
                      },
                    }))
                  }
                />
              </div>
              <button type="submit" className="btn btn-teal">
                Add Reward
              </button>
            </div>
          </form>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Badge Name</th>
                <th>Unlock Criteria</th>
                <th>Times Awarded</th>
                <th>Active</th>
              </tr>
            </thead>
            <tbody>
              {rewards.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600 }}>{r.name}</td>
                  <td style={{ color: 'var(--color-text-secondary)' }}>{r.criteria}</td>
                  <td>
                    <span className="badge badge-purple">{r.awarded} stars</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={r.active}
                      onClick={() => onToggleReward(r.id)}
                      className={`toggle-switch ${r.active ? 'on' : ''}`}
                    >
                      <span className="toggle-knob" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card-table">
        <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Receipt size={20} color="#4cbca6" />
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700 }}>Subscription Transactions</h2>
            <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>
              Recent parent and educator subscription payments.
            </p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>User</th>
                <th>Role</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td style={{ fontWeight: 600 }}>{tx.id}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{tx.user}</td>
                  <td>
                    <span className={`badge ${tx.role === 'Educator' ? 'badge-purple' : 'badge-teal'}`}>
                      {tx.role}
                    </span>
                  </td>
                  <td>{tx.plan}</td>
                  <td style={{ fontWeight: 700, color: 'var(--color-navy-950)' }}>{tx.amount}</td>
                  <td style={{ whiteSpace: 'nowrap', color: 'var(--color-text-secondary)' }}>{tx.date}</td>
                  <td>
                    <span className={`badge ${tx.status === 'Paid' ? 'badge-green' : 'badge-pink'}`}>
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
