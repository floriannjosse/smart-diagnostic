/**
 * Calcule la distance euclidienne entre deux vecteurs de caractéristiques a et b.
 */
function distance(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
    throw new Error("Les vecteurs doivent avoir la même dimension.");
  }
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

/**
 * Classe un vecteur v selon l'algorithme des k plus proches voisins (k-NN)
 * avec règle de majorité stricte et seuil de rejet.
 */
function classify(samples, v, k, maxDistance) {
  if (!Array.isArray(samples) || samples.length < k) {
    throw new Error("Pas assez d'exemples d'apprentissage pour la valeur de k demandée.");
  }

  // 1. Calculer la distance entre v et chaque exemple enregistré
  const neighbors = samples.map((sample) => ({
    label: sample.label,
    d: distance(sample.v, v)
  }));

  // 2. Trier par distance croissante et garder les k plus proches
  neighbors.sort((a, b) => a.d - b.d);
  const kNearest = neighbors.slice(0, k);

  // Distance au voisin le plus proche
  const d = kNearest[0].d;

  // 3. Compter les votes pour les 3 classes (0: Arrêt, 1: Régime A, 2: Régime B)
  const votes = [0, 0, 0];
  for (const neighbor of kNearest) {
    if (neighbor.label >= 0 && neighbor.label <= 2) {
      votes[neighbor.label]++;
    }
  }

  // 4. Règle de rejet : distance minimale trop grande
  if (d > maxDistance) {
    return { label: -1, votes, d };
  }

  // 5. Rechercher la classe ayant obtenu le plus de votes et vérifier la majorité stricte
  let bestLabel = 0;
  let maxVotes = votes[0];
  let tie = false;

  for (let i = 1; i < votes.length; i++) {
    if (votes[i] > maxVotes) {
      maxVotes = votes[i];
      bestLabel = i;
      tie = false;
    } else if (votes[i] === maxVotes) {
      tie = true;
    }
  }

  // Rejet si égalité (pas de majorité stricte) ou si le score ne dépasse pas la moitié de k
  if (tie || maxVotes <= k / 2) {
    return { label: -1, votes, d };
  }

  return { label: bestLabel, votes, d };
}
