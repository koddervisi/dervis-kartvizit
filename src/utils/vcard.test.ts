import assert from 'node:assert/strict';
import { buildVCardString, getInitials, slugifyFilename } from './vcard.ts';

const vcf = buildVCardString({
  fullName: 'Selahattin Kaya',
  jobTitle: 'Kıdemli Yazılım Mimarı',
  company: 'Anadolu Yazılım A.Ş.',
  phone: '+90 532 410 22 88',
  email: 'selahattin@anadoluyazilim.com',
  website: 'anadoluyazilim.com',
  location: 'Kadıköy, İstanbul',
  instagram: '@koddervisi',
});

assert.ok(vcf.startsWith('BEGIN:VCARD\r\nVERSION:3.0'));
assert.ok(vcf.includes('N:Kaya;Selahattin;;;'));
assert.ok(vcf.includes('FN:Selahattin Kaya'));
assert.ok(vcf.includes('TEL;TYPE=CELL,VOICE:+905324102288'));
assert.ok(vcf.includes('URL:https://anadoluyazilim.com'));
assert.ok(vcf.includes('NOTE:Instagram @koddervisi'));
assert.ok(vcf.endsWith('END:VCARD'));

assert.equal(getInitials('Selahattin Kaya'), 'SK');
assert.equal(getInitials('Derviş'), 'DE');
assert.equal(slugifyFilename('Ömer Faruk Şahin'), 'omer-faruk-sahin');

console.log('ALL dervis-kartvizit UNIT TESTS PASSED (4/4)');
