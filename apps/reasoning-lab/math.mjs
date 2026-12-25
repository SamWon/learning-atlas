export const atLeastOne = (p,n) => -Math.expm1(n * Math.log1p(-p))
export const posterior = (p,t,f) => (p*t)/(p*t+(1-p)*f)
export const compare = (p,loss,cost) => Math.sign(cost*100-p*loss)
export const truthRows = [[true,true],[true,false],[false,true],[false,false]]
export const refutesConverse = (a,b) => (!a || b) && b && !a
export const quantifiers = ([a,b,c,d]) => [ (a||b) && (c||d), (a&&c) || (b&&d) ]

export function simulate(p,n,repetitions,random=Math.random) {
  let hits = 0
  for (let trial=0;trial<repetitions;trial++) {
    for (let i=0;i<n;i++) {
      if(random()<p){ hits++; break }
    }
  }
  return hits/repetitions
}
