# First to Pass: Longest Palindromic Substring

A Node.js 22 program that reads each `.in` file from `MAKEFUN_INPUT_DIR`
(falling back to `/input`) and writes the matching `.out` file to
`MAKEFUN_OUTPUT_DIR` (falling back to `/output`). For every input line it
writes the length of that line's longest palindromic substring.

Characters are compared exactly as written: letter case, spaces and
punctuation all count, and empty lines answer 0. Manacher's algorithm
computes the odd and even palindrome radii separately in linear time, so
long lines of one repeated character stay fast and no sentinel characters
are ever mixed into the data.

Run it with:

```sh
node main.ts
```
