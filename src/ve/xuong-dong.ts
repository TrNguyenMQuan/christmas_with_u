/** Tự xuống dòng. Tách khỏi canvas để test được: `do_` trả bề rộng của một chuỗi. */
export function xuongDong(chu: string, rongToiDa: number, do_: (s: string) => number): string[] {
  const ds: string[] = [];
  for (const doan of chu.split('\n')) {
    let dong = '';
    for (const tu of doan.split(' ')) {
      // Cắt theo code point để không làm vỡ emoji
      let con = [...tu];
      // Một từ dài hơn cả dòng thì cắt ra
      while (con.length > 1 && do_(con.join('')) > rongToiDa) {
        let n = con.length - 1;
        while (n > 1 && do_(con.slice(0, n).join('')) > rongToiDa) n--;
        if (dong) {
          ds.push(dong);
          dong = '';
        }
        ds.push(con.slice(0, n).join(''));
        con = con.slice(n);
      }
      const phan = con.join('');
      const thu = dong ? `${dong} ${phan}` : phan;
      if (do_(thu) > rongToiDa && dong) {
        ds.push(dong);
        dong = phan;
      } else dong = thu;
    }
    ds.push(dong);
  }
  return ds;
}
